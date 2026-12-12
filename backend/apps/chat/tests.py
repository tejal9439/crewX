from datetime import timedelta
import pytest
from channels.testing import WebsocketCommunicator
from django.utils import timezone

from config.asgi import application
from apps.accounts.models import User
from apps.accounts.services import get_tokens_for_user
from apps.competitions.models import Competition
from apps.teams.services import create_team
from .models import Message


@pytest.mark.django_db(transaction=True)
@pytest.mark.asyncio
async def test_websocket_chat_auth_and_broadcast(sync_to_async=None):
    from channels.db import database_sync_to_async

    @database_sync_to_async
    def setup_data():
        leader = User.objects.create_user(email='ws_lead@crewx.app', password='Password!123', full_name='WS Leader')
        outsider = User.objects.create_user(email='ws_out@crewx.app', password='Password!123', full_name='WS Outsider')
        comp = Competition.objects.create(
            slug='ws-comp',
            title='WS Hack',
            organizer='Org',
            category='Web',
            description='Desc',
            registration_deadline=timezone.localdate() + timedelta(days=5),
        )
        team = create_team(leader, {'competition': 'ws-comp', 'name': 'WSSquad'})
        return (
            team.id,
            get_tokens_for_user(leader)['access'],
            get_tokens_for_user(outsider)['access'],
        )

    team_id, leader_token, outsider_token = await setup_data()

    # Non-member rejected
    bad_comm = WebsocketCommunicator(application, f'/ws/chat/{team_id}/?token={outsider_token}')
    connected, code = await bad_comm.connect()
    assert not connected

    # Member connects, receives presence, sends message, persists in DB
    comm = WebsocketCommunicator(application, f'/ws/chat/{team_id}/?token={leader_token}')
    connected, _ = await comm.connect()
    assert connected

    presence = await comm.receive_json_from()
    assert presence['type'] == 'presence'
    assert presence['action'] == 'join'

    await comm.send_json_to({'type': 'message', 'content': 'Hello WebSocket Squad!'})
    msg_event = await comm.receive_json_from()
    assert msg_event['type'] == 'message'
    assert msg_event['text'] == 'Hello WebSocket Squad!'

    count = await database_sync_to_async(Message.objects.filter(team_id=team_id).count)()
    assert count == 1

    await comm.disconnect()

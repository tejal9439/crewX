import json
from collections import defaultdict
from channels.db import database_sync_to_async
from channels.generic.websocket import AsyncWebsocketConsumer

from apps.teams.models import Team
from .models import Message
from .services import create_chat_message, is_team_member, serialize_message

# Track active online users per room: {team_id: {user_id: full_name}}
ONLINE_MEMBERS: dict[str, dict[int, str]] = defaultdict(dict)


class TeamChatConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.team_id = self.scope['url_route']['kwargs']['team_id']
        self.room_group_name = f'team_chat_{self.team_id}'
        user = self.scope.get('user')

        if not user or not user.is_authenticated:
            await self.close(code=4001)
            return

        if not str(self.team_id).isdigit():
            await self.close(code=4004)
            return

        member_ok = await database_sync_to_async(is_team_member)(int(self.team_id), user.id)
        if not member_ok:
            await self.close(code=4003)
            return

        self.user = user
        await self.channel_layer.group_add(self.room_group_name, self.channel_name)
        await self.accept()

        ONLINE_MEMBERS[str(self.team_id)][user.id] = user.full_name
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'presence_event',
                'action': 'join',
                'user_id': user.id,
                'user_name': user.full_name,
                'online_users': [
                    {'id': uid, 'name': uname}
                    for uid, uname in ONLINE_MEMBERS[str(self.team_id)].items()
                ],
            },
        )

    async def disconnect(self, close_code):
        if hasattr(self, 'user') and self.user.is_authenticated:
            room_key = str(self.team_id)
            ONLINE_MEMBERS[room_key].pop(self.user.id, None)
            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    'type': 'presence_event',
                    'action': 'leave',
                    'user_id': self.user.id,
                    'user_name': self.user.full_name,
                    'online_users': [
                        {'id': uid, 'name': uname}
                        for uid, uname in ONLINE_MEMBERS[room_key].items()
                    ],
                },
            )
            await self.channel_layer.group_discard(self.room_group_name, self.channel_name)

    async def receive(self, text_data=None, bytes_data=None):
        if not text_data:
            return
        try:
            payload = json.loads(text_data)
        except json.JSONDecodeError:
            return

        event_type = payload.get('type', 'message')

        if event_type == 'typing':
            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    'type': 'typing_event',
                    'user_id': self.user.id,
                    'user_name': self.user.full_name,
                    'is_typing': bool(payload.get('is_typing', True)),
                },
            )
            return

        content = str(payload.get('content') or payload.get('text') or '').strip()
        if not content:
            return
        is_nudge = bool(payload.get('isNudge') or payload.get('is_nudge') or event_type == 'nudge')

        saved = await self._persist_message(int(self.team_id), self.user, content, is_nudge)
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'chat_message',
                'message': saved,
            },
        )

    @database_sync_to_async
    def _persist_message(self, team_id: int, user, content: str, is_nudge: bool) -> dict:
        team = Team.objects.get(pk=team_id)
        msg = create_chat_message(team=team, sender=user, content=content, is_nudge=is_nudge)
        msg = Message.objects.select_related('sender').get(pk=msg.pk)
        return serialize_message(msg)

    async def chat_message(self, event):
        await self.send(text_data=json.dumps({'type': 'message', **event['message']}))

    async def presence_event(self, event):
        await self.send(
            text_data=json.dumps({
                'type': 'presence',
                'action': event['action'],
                'user_id': event['user_id'],
                'user_name': event['user_name'],
                'online_users': event['online_users'],
            })
        )

    async def typing_event(self, event):
        if event['user_id'] == self.user.id:
            return
        await self.send(
            text_data=json.dumps({
                'type': 'typing',
                'user_id': event['user_id'],
                'user_name': event['user_name'],
                'is_typing': event['is_typing'],
            })
        )

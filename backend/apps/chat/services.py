from django.utils import timezone
from apps.teams.models import Team, TeamMember
from .models import Message, MessageReadState


def serialize_message(msg: Message) -> dict:
    return {
        'id': msg.id,
        'teamId': msg.team_id,
        'team': msg.team_id,
        'senderId': msg.sender_id,
        'senderName': msg.sender.full_name,
        'text': msg.content,
        'content': msg.content,
        'isNudge': msg.is_nudge,
        'timestamp': timezone.localtime(msg.created_at).strftime('%I:%M %p'),
        'created_at': msg.created_at.isoformat(),
    }


def is_team_member(team_id: int, user_id: int) -> bool:
    return TeamMember.objects.filter(team_id=team_id, user_id=user_id).exists()


def create_chat_message(team: Team, sender, content: str, is_nudge: bool = False) -> Message:
    msg = Message.objects.create(
        team=team,
        sender=sender,
        content=content.strip(),
        is_nudge=is_nudge,
    )
    MessageReadState.objects.update_or_create(
        user=sender,
        team=team,
        defaults={'last_read_message': msg},
    )
    return msg


def mark_team_messages_read(team: Team, user) -> None:
    latest = Message.objects.filter(team=team).order_by('-created_at', '-id').first()
    MessageReadState.objects.update_or_create(
        user=user,
        team=team,
        defaults={'last_read_message': latest},
    )

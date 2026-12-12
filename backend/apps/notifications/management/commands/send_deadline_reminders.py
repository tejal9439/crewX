from django.core.management.base import BaseCommand
from apps.notifications.services import send_upcoming_deadline_reminders


class Command(BaseCommand):
    help = 'Send notifications for incomplete tasks with deadlines within 24 hours.'

    def handle(self, *args, **options):
        count = send_upcoming_deadline_reminders()
        self.stdout.write(self.style.SUCCESS(f'Sent {count} task deadline reminder(s).'))

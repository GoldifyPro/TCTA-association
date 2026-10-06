from django.core.management.base import BaseCommand

from apps.payments.renewals import send_reminders


class Command(BaseCommand):
    help = "Email members the renewal reminder now due (each one once). Run daily, e.g. from cron."

    def handle(self, *args, **options):
        sent = send_reminders()
        self.stdout.write(f"Sent {sent} renewal reminder{'' if sent == 1 else 's'}.")

import os

from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from django.core.management.base import BaseCommand, CommandError


class Command(BaseCommand):
    help = "Create or reset the public demo dispatcher."

    def handle(self, *args, **options):
        password = os.getenv("DEMO_PASSWORD")
        if not password:
            raise CommandError("DEMO_PASSWORD is not set")

        user, _ = get_user_model().objects.get_or_create(username="demo")
        user.set_password(password)
        user.is_active = True
        user.is_staff = False
        user.is_superuser = False
        user.save()
        group, _ = Group.objects.get_or_create(name="dispatcher")
        user.groups.set([group])
        self.stdout.write(self.style.SUCCESS("Demo user ready"))
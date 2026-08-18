from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand

User = get_user_model()


class Command(BaseCommand):
    help = "Создает администратора по умолчанию"

    def handle(self, *args, **options):
        if not User.objects.filter(username="admin").exists():
            User.objects.create_superuser(
                username="admin",
                email="admin@example.com",
                password="Admin123!",
                first_name="Admin",
                last_name="Adminov",
                is_admin=True,
            )
            self.stdout.write(self.style.SUCCESS("Администратор успешно создан"))
        else:
            self.stdout.write(self.style.WARNING("Администратор уже существует"))

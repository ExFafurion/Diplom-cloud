import os

from django.conf import settings
from django.core.management.base import BaseCommand


class Command(BaseCommand):
    help = "Создает необходимые директории для файлового хранилища"

    def handle(self, *args, **options):
        # Создаем корневую директорию для файлов
        storage_root = settings.FILE_STORAGE_ROOT
        os.makedirs(storage_root, exist_ok=True)
        self.stdout.write(
            self.style.SUCCESS(f"Создана директория хранилища: {storage_root}")
        )

        # Создаем директории для статических и медиа файлов
        static_root = settings.STATIC_ROOT
        media_root = settings.MEDIA_ROOT

        os.makedirs(static_root, exist_ok=True)
        os.makedirs(media_root, exist_ok=True)

        self.stdout.write(self.style.SUCCESS("Созданы директории static и media"))

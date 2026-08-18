import os
import uuid
from typing import ClassVar

from django.conf import settings
from django.db import models


class File(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="files"
    )
    original_name = models.CharField(max_length=255)
    size = models.BigIntegerField()
    upload_date = models.DateTimeField(auto_now_add=True)
    last_download_date = models.DateTimeField(null=True, blank=True)
    comment = models.TextField(blank=True, default="")
    file_path = models.CharField(max_length=500)
    special_link = models.CharField(max_length=64, unique=True)

    def save(self, *args, **kwargs):
        if not self.special_link:
            self.special_link = uuid.uuid4().hex
        super().save(*args, **kwargs)

    def delete(self, *args, **kwargs):
        # Удаляем физический файл
        if os.path.exists(self.file_path):
            os.remove(self.file_path)
        super().delete(*args, **kwargs)

    class Meta:
        db_table = "files"
        verbose_name = "Файл"
        verbose_name_plural = "Файлы"
        ordering: ClassVar[list] = ["-upload_date"]

import uuid
from typing import ClassVar

from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    email = models.EmailField(unique=True)
    is_admin = models.BooleanField(default=False, verbose_name="Администратор")
    storage_path = models.CharField(max_length=255, unique=True, blank=True)

    USERNAME_FIELD = "username"
    REQUIRED_FIELDS: ClassVar[list] = ["email", "first_name", "last_name"]

    def save(self, *args, **kwargs):
        if not self.storage_path:
            self.storage_path = uuid.uuid4().hex
        super().save(*args, **kwargs)

    class Meta:
        db_table = "users"
        verbose_name = "Пользователь"
        verbose_name_plural = "Пользователи"
        ordering: ClassVar[list] = ["-date_joined"]

    def __str__(self):
        return f"{self.username} ({self.get_full_name()})"

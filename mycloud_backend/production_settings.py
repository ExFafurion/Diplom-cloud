import os

from .settings import *

DEBUG = False

ALLOWED_HOSTS = [
    "your-domain.reg.ru",
    "www.your-domain.reg.ru",
    "localhost",
    "127.0.0.1",
]

# Настройки безопасности
SECURE_SSL_REDIRECT = True
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
SECURE_BROWSER_XSS_FILTER = True
SECURE_CONTENT_TYPE_NOSNIFF = True
X_FRAME_OPTIONS = "DENY"

# CORS настройки для production
CORS_ALLOWED_ORIGINS = [
    "https://your-domain.reg.ru",
    "https://www.your-domain.reg.ru",
]

CSRF_TRUSTED_ORIGINS = [
    "https://your-domain.reg.ru",
    "https://www.your-domain.reg.ru",
]

# Статические файлы
STATIC_ROOT = os.path.join(BASE_DIR, "staticfiles")
STATICFILES_DIRS = [
    os.path.join(BASE_DIR, "frontend", "build", "static"),
]

# Медиа файлы
MEDIA_ROOT = os.path.join(BASE_DIR, "media")
FILE_STORAGE_ROOT = os.path.join(BASE_DIR, "file_storage")

# База данных PostgreSQL (настройки для reg.ru)
DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": "your_db_name",
        "USER": "your_db_user",
        "PASSWORD": "your_db_password",
        "HOST": "localhost",
        "PORT": "5432",
    }
}

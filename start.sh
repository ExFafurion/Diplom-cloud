#!/bin/bash

# Активация виртуального окружения
source venv/bin/activate

# Применение миграций
python manage.py migrate

# Сбор статических файлов
python manage.py collectstatic --noinput

# Создание администратора если нужно
python manage.py initadmin

# Запуск Gunicorn
gunicorn mycloud_backend.wsgi:application \
    --bind 0.0.0.0:8000 \
    --workers 3 \
    --timeout 120 \
    --access-logfile /var/log/mycloud/access.log \
    --error-logfile /var/log/mycloud/error.log
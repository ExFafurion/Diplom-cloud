import re
from typing import ClassVar

from django.contrib.auth import get_user_model
from rest_framework import serializers

User = get_user_model()


class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True, required=True, style={"input_type": "password"}
    )
    password_confirm = serializers.CharField(
        write_only=True, required=True, style={"input_type": "password"}
    )

    class Meta:
        model = User
        fields = (
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "password",
            "password_confirm",
        )
        extra_kwargs: ClassVar[dict] = {
            "email": {"required": True},
            "first_name": {"required": True},
            "last_name": {"required": True},
        }

    def validate_username(self, value):
        if not re.match(r"^[a-zA-Z][a-zA-Z0-9]{3,19}$", value):
            raise serializers.ValidationError(
                "Логин должен содержать только латинские буквы и цифры, "
                "начинаться с буквы и иметь длину от 4 до 20 символов"
            )
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError(
                "Пользователь с таким логином уже существует"
            )
        return value

    def validate_email(self, value):
        if not re.match(r"^[^\s@]+@[^\s@]+\.[^\s@]+$", value):
            raise serializers.ValidationError("Введите корректный email адрес")
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError(
                "Пользователь с таким email уже существует"
            )
        return value

    def validate_password(self, value):
        if len(value) < 6:
            raise serializers.ValidationError(
                "Пароль должен содержать не менее 6 символов"
            )
        if not re.search(r"[A-Z]", value):
            raise serializers.ValidationError(
                "Пароль должен содержать хотя бы одну заглавную букву"
            )
        if not re.search(r"[0-9]", value):
            raise serializers.ValidationError(
                "Пароль должен содержать хотя бы одну цифру"
            )
        if not re.search(r'[!@#$%^&*(),.?":{}|<>]', value):
            raise serializers.ValidationError(
                "Пароль должен содержать хотя бы один специальный символ"
            )
        return value

    def validate(self, data):
        if data["password"] != data["password_confirm"]:
            raise serializers.ValidationError(
                {"password_confirm": "Пароли не совпадают"}
            )
        return data

    def create(self, validated_data):
        validated_data.pop("password_confirm")
        password = validated_data.pop("password")

        # Создаем пользователя
        user = User(**validated_data)
        user.set_password(password)
        user.save()

        # Создаем директорию для хранилища пользователя
        import os

        from django.conf import settings

        user_storage_path = os.path.join(settings.FILE_STORAGE_ROOT, user.storage_path)
        os.makedirs(user_storage_path, exist_ok=True)

        return user


class UserSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = (
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "full_name",
            "is_admin",
            "is_superuser",
            "storage_path",
            "date_joined",
            "last_login",
        )
        read_only_fields = (
            "id",
            "username",
            "storage_path",
            "date_joined",
            "last_login",
        )

    def get_full_name(self, obj):
        return obj.get_full_name()


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(style={"input_type": "password"})

import logging
import traceback
from typing import ClassVar

from django.contrib.auth import authenticate, get_user_model, login, logout
from django.http import JsonResponse
from django.views.decorators.csrf import ensure_csrf_cookie
from rest_framework import permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import LoginSerializer, UserRegistrationSerializer, UserSerializer

logger = logging.getLogger(__name__)
User = get_user_model()


class RegistrationView(APIView):
    permission_classes: ClassVar[list] = [permissions.AllowAny]

    def post(self, request):
        logger.info(f"Попытка регистрации пользователя: {request.data.get('username')}")
        logger.debug(f"Данные регистрации: {request.data}")

        serializer = UserRegistrationSerializer(data=request.data)

        if serializer.is_valid():
            try:
                user = serializer.save()
                logger.info(f"Пользователь успешно зарегистрирован: {user.username}")

                # Автоматически входим после регистрации
                login(request, user)

                return Response(
                    UserSerializer(user).data, status=status.HTTP_201_CREATED
                )
            except Exception as e:  # noqa: BLE001
                logger.error(f"Ошибка при создании пользователя: {e!s}")
                logger.error(traceback.format_exc())
                return Response(
                    {"error": "Ошибка при создании пользователя", "detail": str(e)},
                    status=status.HTTP_500_INTERNAL_SERVER_ERROR,
                )
        else:
            logger.warning(f"Ошибка валидации: {serializer.errors}")
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class LoginView(APIView):
    permission_classes: ClassVar[list] = [permissions.AllowAny]

    def post(self, request):
        logger.info(f"Попытка входа пользователя: {request.data.get('username')}")

        serializer = LoginSerializer(data=request.data)

        if serializer.is_valid():
            username = serializer.validated_data["username"]
            password = serializer.validated_data["password"]

            user = authenticate(request, username=username, password=password)

            if user is not None:
                login(request, user)
                logger.info(f"Пользователь {username} успешно аутентифицирован")
                return Response(UserSerializer(user).data)
            else:
                logger.warning(
                    f"Неудачная попытка аутентификации для пользователя {username}"
                )
                return Response(
                    {"error": "Неверный логин или пароль"},
                    status=status.HTTP_401_UNAUTHORIZED,
                )

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class LogoutView(APIView):
    def post(self, request):
        username = (
            request.user.username if request.user.is_authenticated else "Anonymous"
        )
        logout(request)
        logger.info(f"Пользователь {username} вышел из системы")
        return Response({"message": "Успешный выход из системы"})


class UserListView(APIView):
    permission_classes: ClassVar[list] = [permissions.IsAuthenticated]

    def get(self, request):
        if not request.user.is_admin and not request.user.is_superuser:
            logger.warning(
                f"Пользователь {request.user.username} попытался получить список пользователей без прав администратора"
            )
            return Response(
                {"error": "Доступ запрещен. Требуются права администратора"},
                status=status.HTTP_403_FORBIDDEN,
            )

        users = User.objects.all()
        serializer = UserSerializer(users, many=True)
        logger.info(
            f"Администратор {request.user.username} получил список пользователей"
        )
        return Response(serializer.data)


class UserDetailView(APIView):
    permission_classes: ClassVar[list] = [permissions.IsAuthenticated]

    def get(self, request, user_id):
        if (
            not request.user.is_admin
            and not request.user.is_superuser
            and request.user.id != user_id
        ):
            return Response(
                {"error": "Доступ запрещен"}, status=status.HTTP_403_FORBIDDEN
            )

        try:
            user = User.objects.get(id=user_id)
            serializer = UserSerializer(user)
            return Response(serializer.data)
        except User.DoesNotExist:
            return Response(
                {"error": "Пользователь не найден"}, status=status.HTTP_404_NOT_FOUND
            )

    def delete(self, request, user_id):
        if not request.user.is_admin and not request.user.is_superuser:
            return Response(
                {"error": "Доступ запрещен. Требуются права администратора"},
                status=status.HTTP_403_FORBIDDEN,
            )

        try:
            user = User.objects.get(id=user_id)

            # Защита от удаления самого себя
            if user.id == request.user.id:
                return Response(
                    {"error": "Нельзя удалить самого себя"},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            # Защита от удаления суперпользователя
            if user.is_superuser:
                return Response(
                    {"error": "Нельзя удалить суперпользователя"},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            username = user.username
            user.delete()
            logger.info(
                f"Администратор {request.user.username} удалил пользователя {username}"
            )
            return Response({"message": f"Пользователь {username} удален"})
        except User.DoesNotExist:
            return Response(
                {"error": "Пользователь не найден"}, status=status.HTTP_404_NOT_FOUND
            )

    def patch(self, request, user_id):
        if not request.user.is_admin and not request.user.is_superuser:
            return Response(
                {"error": "Доступ запрещен. Требуются права администратора"},
                status=status.HTTP_403_FORBIDDEN,
            )

        try:
            user = User.objects.get(id=user_id)

            # Защита от изменения прав суперпользователя
            if user.is_superuser:
                return Response(
                    {"error": "Нельзя изменить права суперпользователя"},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            if "is_admin" in request.data:
                user.is_admin = request.data["is_admin"]
                user.save()
                logger.info(
                    f"Администратор {request.user.username} изменил права пользователя {user.username}"
                )

            serializer = UserSerializer(user)
            return Response(serializer.data)
        except User.DoesNotExist:
            return Response(
                {"error": "Пользователь не найден"}, status=status.HTTP_404_NOT_FOUND
            )


@api_view(["GET"])
@permission_classes([permissions.IsAuthenticated])
def current_user(request):
    serializer = UserSerializer(request.user)
    return Response(serializer.data)


@ensure_csrf_cookie
def get_csrf_token(request):
    return JsonResponse({"detail": "CSRF cookie set"})

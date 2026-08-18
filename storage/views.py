import logging
import os
import uuid
from typing import ClassVar

from django.conf import settings
from django.contrib.auth import get_user_model
from django.http import FileResponse
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import permissions, status
from rest_framework.exceptions import PermissionDenied
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import File
from .serializers import (
    FileCommentSerializer,
    FileRenameSerializer,
    FileSerializer,
    FileUploadSerializer,
)

logger = logging.getLogger(__name__)
User = get_user_model()


class FileListView(APIView):
    permission_classes: ClassVar[list] = [permissions.IsAuthenticated]

    def get(self, request, user_id=None):
        if user_id and request.user.is_admin:
            try:
                user = User.objects.get(id=user_id)
            except User.DoesNotExist:
                return Response(
                    {"error": "Пользователь не найден"},
                    status=status.HTTP_404_NOT_FOUND,
                )
        else:
            user = request.user

        files = File.objects.filter(user=user)
        serializer = FileSerializer(files, many=True)
        logger.info(
            f"Пользователь {request.user.username} запросил список файлов для пользователя {user.username}"
        )
        return Response(serializer.data)


class FileUploadView(APIView):
    permission_classes: ClassVar[list] = [permissions.IsAuthenticated]
    parser_classes: ClassVar[list] = [MultiPartParser, FormParser]

    def post(self, request, user_id=None):
        if user_id and request.user.is_admin:
            try:
                user = User.objects.get(id=user_id)
            except User.DoesNotExist:
                return Response(
                    {"error": "Пользователь не найден"},
                    status=status.HTTP_404_NOT_FOUND,
                )
        else:
            user = request.user

        serializer = FileUploadSerializer(data=request.data)

        if serializer.is_valid():
            uploaded_file = serializer.validated_data["file"]
            comment = serializer.validated_data.get("comment", "")

            user_storage_path = os.path.join(
                settings.FILE_STORAGE_ROOT, user.storage_path
            )
            os.makedirs(user_storage_path, exist_ok=True)

            file_extension = os.path.splitext(uploaded_file.name)[1]
            unique_filename = f"{uuid.uuid4().hex}{file_extension}"
            file_path = os.path.join(user_storage_path, unique_filename)

            with open(file_path, "wb+") as destination:
                destination.writelines(uploaded_file.chunks())

            file_obj = File.objects.create(
                user=user,
                original_name=uploaded_file.name,
                size=uploaded_file.size,
                comment=comment,
                file_path=file_path,
            )

            logger.info(
                f"Пользователь {request.user.username} загрузил файл {uploaded_file.name} для пользователя {user.username}"
            )
            return Response(
                FileSerializer(file_obj).data, status=status.HTTP_201_CREATED
            )

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class FileDetailView(APIView):
    permission_classes: ClassVar[list] = [permissions.IsAuthenticated]

    def get_object(self, request, file_id):
        file_obj = get_object_or_404(File, id=file_id)
        if not request.user.is_admin and file_obj.user != request.user:
            raise PermissionDenied("Доступ запрещен")
        return file_obj

    def get(self, request, file_id):
        file_obj = self.get_object(request, file_id)
        serializer = FileSerializer(file_obj)
        return Response(serializer.data)

    def delete(self, request, file_id):
        file_obj = self.get_object(request, file_id)
        original_name = file_obj.original_name
        file_path = file_obj.file_path

        # Удаляем запись из БД
        file_obj.delete()

        # Удаляем физический файл
        if os.path.exists(file_path):
            os.remove(file_path)

        logger.info(f"Пользователь {request.user.username} удалил файл {original_name}")
        return Response({"message": f"Файл {original_name} удален"})

    def patch(self, request, file_id):
        file_obj = self.get_object(request, file_id)

        if "new_name" in request.data:
            rename_serializer = FileRenameSerializer(data=request.data)
            if rename_serializer.is_valid():
                new_name = rename_serializer.validated_data["new_name"]
                old_name = file_obj.original_name
                file_obj.original_name = new_name
                file_obj.save()
                logger.info(
                    f"Пользователь {request.user.username} переименовал файл с {old_name} на {new_name}"
                )
                return Response(FileSerializer(file_obj).data)
            return Response(
                rename_serializer.errors, status=status.HTTP_400_BAD_REQUEST
            )

        if "comment" in request.data:
            comment_serializer = FileCommentSerializer(data=request.data)
            if comment_serializer.is_valid():
                file_obj.comment = comment_serializer.validated_data["comment"]
                file_obj.save()
                logger.info(
                    f"Пользователь {request.user.username} изменил комментарий к файлу {file_obj.original_name}"
                )
                return Response(FileSerializer(file_obj).data)
            return Response(
                comment_serializer.errors, status=status.HTTP_400_BAD_REQUEST
            )

        return Response(
            {"error": "Не указаны параметры для изменения"},
            status=status.HTTP_400_BAD_REQUEST,
        )


class FileDownloadView(APIView):
    permission_classes: ClassVar[list] = [permissions.IsAuthenticated]

    def get(self, request, file_id):
        file_obj = get_object_or_404(File, id=file_id)

        if not request.user.is_admin and file_obj.user != request.user:
            return Response(
                {"error": "Доступ запрещен"}, status=status.HTTP_403_FORBIDDEN
            )

        file_obj.last_download_date = timezone.now()
        file_obj.save()

        logger.info(
            f"Пользователь {request.user.username} скачал файл {file_obj.original_name}"
        )

        try:
            response = FileResponse(
                open(file_obj.file_path, "rb"),  # noqa: SIM115
                as_attachment=True,
                filename=file_obj.original_name,
            )
            return response
        except FileNotFoundError:
            return Response(
                {"error": "Файл не найден на сервере"}, status=status.HTTP_404_NOT_FOUND
            )


class FileDownloadByLinkView(APIView):
    permission_classes: ClassVar[list] = [permissions.AllowAny]

    def get(self, request, special_link):
        try:
            file_obj = File.objects.get(special_link=special_link)
        except File.DoesNotExist:
            return Response(
                {"error": "Файл не найден"}, status=status.HTTP_404_NOT_FOUND
            )

        file_obj.last_download_date = timezone.now()
        file_obj.save()

        logger.info(f"Файл {file_obj.original_name} скачан по специальной ссылке")

        try:
            response = FileResponse(
                open(file_obj.file_path, "rb"),  # noqa: SIM115
                as_attachment=True,
                filename=file_obj.original_name,
            )
            return response
        except FileNotFoundError:
            return Response(
                {"error": "Файл не найден на сервере"}, status=status.HTTP_404_NOT_FOUND
            )

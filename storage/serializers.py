from rest_framework import serializers

from .models import File


class FileSerializer(serializers.ModelSerializer):
    class Meta:
        model = File
        fields = (
            "id",
            "original_name",
            "size",
            "upload_date",
            "last_download_date",
            "comment",
            "special_link",
        )
        read_only_fields = (
            "id",
            "size",
            "upload_date",
            "last_download_date",
            "special_link",
        )


class FileUploadSerializer(serializers.Serializer):
    file = serializers.FileField()
    comment = serializers.CharField(required=False, allow_blank=True, default="")


class FileRenameSerializer(serializers.Serializer):
    new_name = serializers.CharField(max_length=255)


class FileCommentSerializer(serializers.Serializer):
    comment = serializers.CharField(allow_blank=True)

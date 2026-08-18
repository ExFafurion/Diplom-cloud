from django.urls import path

from . import views

urlpatterns = [
    path("files/", views.FileListView.as_view(), name="file-list"),
    path("files/<int:user_id>/", views.FileListView.as_view(), name="file-list-user"),
    path("upload/", views.FileUploadView.as_view(), name="file-upload"),
    path(
        "upload/<int:user_id>/", views.FileUploadView.as_view(), name="file-upload-user"
    ),
    path("file/<int:file_id>/", views.FileDetailView.as_view(), name="file-detail"),
    path(
        "download/<int:file_id>/",
        views.FileDownloadView.as_view(),
        name="file-download",
    ),
    path(
        "link/<str:special_link>/",
        views.FileDownloadByLinkView.as_view(),
        name="file-download-by-link",
    ),
]

from django.urls import path

from .views import (
    BulletinAdminDetailView,
    BulletinAdminListView,
    BulletinAdminPdfView,
    BulletinDraftView,
    BulletinListView,
    BulletinPdfView,
)

urlpatterns = [
    path("", BulletinListView.as_view(), name="bulletins"),
    path("<int:pk>/pdf/", BulletinPdfView.as_view(), name="bulletin-pdf"),
    path("manage/", BulletinAdminListView.as_view(), name="bulletins-manage"),
    path("manage/draft/", BulletinDraftView.as_view(), name="bulletins-draft"),
    path("manage/<int:pk>/", BulletinAdminDetailView.as_view(), name="bulletins-manage-detail"),
    path("manage/<int:pk>/pdf/", BulletinAdminPdfView.as_view(), name="bulletins-manage-pdf"),
]

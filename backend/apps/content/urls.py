from django.urls import path

from .views import (
    NewsAdminDetailView,
    NewsAdminFileView,
    NewsAdminListView,
    NewsDetailView,
    NewsFileView,
    NewsListView,
)

urlpatterns = [
    path("", NewsListView.as_view(), name="news"),
    path("<int:pk>/", NewsDetailView.as_view(), name="news-detail"),
    path("<int:pk>/image/", NewsFileView.as_view(field="image"), name="news-image"),
    path("<int:pk>/attachment/", NewsFileView.as_view(field="attachment"), name="news-attachment"),
    path("manage/", NewsAdminListView.as_view(), name="news-manage"),
    path("manage/<int:pk>/", NewsAdminDetailView.as_view(), name="news-manage-detail"),
    path("manage/<int:pk>/image/", NewsAdminFileView.as_view(field="image"), name="news-manage-image"),
    path("manage/<int:pk>/attachment/", NewsAdminFileView.as_view(field="attachment"), name="news-manage-attachment"),
]

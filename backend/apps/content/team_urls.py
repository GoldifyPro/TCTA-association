from django.urls import path

from .team_views import TeamAdminDetailView, TeamAdminListView, TeamAdminPhotoView, TeamListView, TeamPhotoView

urlpatterns = [
    path("", TeamListView.as_view(), name="team"),
    path("<int:pk>/photo/", TeamPhotoView.as_view(), name="team-photo"),
    path("manage/", TeamAdminListView.as_view(), name="team-manage"),
    path("manage/<int:pk>/", TeamAdminDetailView.as_view(), name="team-manage-detail"),
    path("manage/<int:pk>/photo/", TeamAdminPhotoView.as_view(), name="team-manage-photo"),
]

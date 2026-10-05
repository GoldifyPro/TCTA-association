from django.urls import path

from .views import EventAdminDetailView, EventAdminListView, EventImageView, EventListView

urlpatterns = [
    path("", EventListView.as_view(), name="events"),
    path("<int:pk>/image/", EventImageView.as_view(), name="event-image"),
    path("manage/", EventAdminListView.as_view(), name="events-manage"),
    path("manage/<int:pk>/", EventAdminDetailView.as_view(), name="events-manage-detail"),
]

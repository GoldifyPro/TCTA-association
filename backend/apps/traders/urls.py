from django.urls import path

from .views import MyProfileView, TraderListView

urlpatterns = [
    path("", TraderListView.as_view(), name="trader-list"),
    path("me/", MyProfileView.as_view(), name="my-profile"),
]

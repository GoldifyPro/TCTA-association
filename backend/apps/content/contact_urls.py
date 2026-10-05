from django.urls import path

from .views import ContactAdminDetailView, ContactAdminListView, ContactView

urlpatterns = [
    path("", ContactView.as_view(), name="contact"),
    path("manage/", ContactAdminListView.as_view(), name="contact-manage"),
    path("manage/<int:pk>/", ContactAdminDetailView.as_view(), name="contact-manage-detail"),
]

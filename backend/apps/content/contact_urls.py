from django.urls import path

from .views import (
    ContactAdminDetailView,
    ContactAdminListView,
    ContactReplyView,
    ContactView,
    ReplyTemplateDetailView,
    ReplyTemplateListView,
)

urlpatterns = [
    path("", ContactView.as_view(), name="contact"),
    path("manage/", ContactAdminListView.as_view(), name="contact-manage"),
    path("manage/<int:pk>/", ContactAdminDetailView.as_view(), name="contact-manage-detail"),
    path("manage/<int:pk>/reply/", ContactReplyView.as_view(), name="contact-manage-reply"),
    path("templates/", ReplyTemplateListView.as_view(), name="contact-templates"),
    path("templates/<int:pk>/", ReplyTemplateDetailView.as_view(), name="contact-template-detail"),
]

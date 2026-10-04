from django.urls import path

from .views import MemberDetailView, MemberExportView, MyProfileView, ResetPasswordView, TraderListView

urlpatterns = [
    path("", TraderListView.as_view(), name="trader-list"),
    path("me/", MyProfileView.as_view(), name="my-profile"),
    path("export/", MemberExportView.as_view(), name="member-export"),
    path("<str:member_id>/", MemberDetailView.as_view(), name="member-detail"),
    path("<str:member_id>/reset-password/", ResetPasswordView.as_view(), name="member-reset-password"),
]

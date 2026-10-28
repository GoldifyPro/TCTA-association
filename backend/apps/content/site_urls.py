from django.urls import path

from .views import EmailStatusView, EmailTestView, MembersGroupView, SiteSettingsView

urlpatterns = [
    path("", SiteSettingsView.as_view(), name="site-settings"),
    path("email/", EmailStatusView.as_view(), name="site-email"),
    path("members-group/", MembersGroupView.as_view(), name="site-members-group"),
    path("email/test/", EmailTestView.as_view(), name="site-email-test"),
]

from django.urls import path

from .staff import StaffDetailView, StaffListView, StaffResetPasswordView

urlpatterns = [
    path("", StaffListView.as_view(), name="staff"),
    path("<int:pk>/", StaffDetailView.as_view(), name="staff-detail"),
    path("<int:pk>/reset-password/", StaffResetPasswordView.as_view(), name="staff-reset-password"),
]

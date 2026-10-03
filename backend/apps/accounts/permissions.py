from rest_framework.permissions import BasePermission

from .models import User


class IsMember(BasePermission):
    message = "This is only available to TCTA members."

    def has_permission(self, request, view) -> bool:
        user = request.user
        return bool(user and user.is_authenticated and user.role == User.Role.MEMBER)


class IsAdminRole(BasePermission):
    message = "This is only available to TCTA administrators."

    def has_permission(self, request, view) -> bool:
        user = request.user
        return bool(user and user.is_authenticated and user.role == User.Role.ADMIN)

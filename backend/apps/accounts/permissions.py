from rest_framework.permissions import BasePermission

from .models import User


class IsMember(BasePermission):
    message = "This is only available to TCTA members."

    def has_permission(self, request, view) -> bool:
        user = request.user
        if not (user and user.is_authenticated and user.role == User.Role.MEMBER):
            return False
        # A member suspended while signed in loses access straight away, not when their token expires.
        if reason := user.access_blocked_reason:
            self.message = reason
            return False
        # Thirty days after the membership ends, only the pages needed to renew stay open (`allow_lapsed`).
        trader = getattr(user, "trader_profile", None)
        if trader and not getattr(view, "allow_lapsed", False) and trader.membership_state == "LAPSED":
            self.message = (
                f"Your membership ended on {trader.membership_end:%d %B %Y}. "
                "Renew it on the Payments page to use the rest of the system."
            )
            return False
        return True


class IsAdminRole(BasePermission):
    message = "This is only available to TCTA administrators."

    def has_permission(self, request, view) -> bool:
        user = request.user
        return bool(user and user.is_authenticated and user.role == User.Role.ADMIN)

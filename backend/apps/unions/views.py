from rest_framework import generics

from apps.accounts.models import User
from apps.accounts.permissions import IsAdminRole, IsMember

from .models import Union
from .serializers import UnionSerializer


def _is_admin(request) -> bool:
    return request.user.role == User.Role.ADMIN


class UnionListView(generics.ListCreateAPIView):
    """GET (members and admins): the cooperative unions; members see active ones only. POST (admins): add one."""

    serializer_class = UnionSerializer
    pagination_class = None

    def get_permissions(self):
        return [IsAdminRole()] if self.request.method == "POST" else [(IsMember | IsAdminRole)()]

    def get_queryset(self):
        unions = Union.objects.all()
        return unions if _is_admin(self.request) else unions.filter(is_active=True)


class UnionDetailView(generics.RetrieveUpdateAPIView):
    """GET/PATCH (admins): one union, to edit it or hide it from members."""

    permission_classes = [IsAdminRole]
    serializer_class = UnionSerializer
    queryset = Union.objects.all()
    http_method_names = ["get", "patch", "options"]

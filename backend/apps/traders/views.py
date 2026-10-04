from django.shortcuts import get_object_or_404
from rest_framework import generics

from apps.accounts.permissions import IsAdminRole, IsMember

from .models import Trader
from .serializers import MemberProfileSerializer, TraderSerializer


class MyProfileView(generics.RetrieveAPIView):
    permission_classes = [IsMember]
    serializer_class = MemberProfileSerializer

    def get_object(self) -> Trader:
        return get_object_or_404(Trader, user=self.request.user)


class TraderListView(generics.ListAPIView):
    permission_classes = [IsAdminRole]
    serializer_class = TraderSerializer
    queryset = Trader.objects.order_by("-join_date", "-member_id")
    # The admin table shows every trader and has no paging yet.
    pagination_class = None

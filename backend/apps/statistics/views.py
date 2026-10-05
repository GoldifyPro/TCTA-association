from django.db import connection
from django.db.models.functions import Lower, Trim
from django.utils import timezone
from django.utils.decorators import method_decorator
from django.views.decorators.cache import cache_page
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsAdminRole
from apps.auctions.models import Auction
from apps.claims.models import Claim
from apps.traders.models import Application, Trader


class OverviewView(APIView):
    """GET (admins): the numbers on Admin › Overview."""

    permission_classes = [IsAdminRole]

    def get(self, request):
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
        return Response(
            {
                "total_members": Trader.objects.filter(status="ACTIVE").count(),
                "active_auctions": Auction.objects.filter(
                    status=Auction.Status.SCHEDULED, date=timezone.localdate()
                ).count(),
                "pending_claims": Claim.objects.exclude(status=Claim.Status.RESOLVED).count(),
                "new_applications": Application.objects.filter(status=Application.Status.SUBMITTED).count(),
                "checked_at": timezone.localtime(),
            }
        )


@method_decorator(cache_page(300), name="get")
class PublicStatsView(APIView):
    """GET (anyone): the numbers on the public website. Cached for five minutes."""

    authentication_classes = []
    permission_classes = [AllowAny]

    def get(self, request):
        active = Trader.objects.filter(status="ACTIVE")
        countries = active.exclude(country="").annotate(name=Lower(Trim("country"))).values("name").distinct()
        return Response(
            {
                "active_members": active.count(),
                # Distinct countries active members are registered in.
                "countries_reached": countries.count(),
                "issues_resolved": Claim.objects.filter(status=Claim.Status.RESOLVED).count(),
            }
        )

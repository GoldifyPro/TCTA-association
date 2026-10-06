from django.db import connection
from django.db.models.functions import Lower, Trim
from django.utils import timezone
from django.utils.decorators import method_decorator
from django.views.decorators.cache import cache_page
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.models import User
from apps.accounts.permissions import IsAdminRole, IsMember
from apps.auctions.models import Auction, season_of
from apps.claims.models import Claim
from apps.traders.models import Application, Trader

from .season import season_statistics, valid_season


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


class SeasonStatsView(APIView):
    """GET (members and admins, `?season=2025/26`, default the current season): the Statistics section."""

    def get_permissions(self):
        return [(IsMember | IsAdminRole)()]

    def get(self, request):
        season = request.query_params.get("season") or season_of(timezone.localdate())
        if not valid_season(season):
            raise ValidationError({"season": ["Choose a season like 2025/26."]})
        return Response(season_statistics(season, include_members=request.user.role == User.Role.ADMIN))

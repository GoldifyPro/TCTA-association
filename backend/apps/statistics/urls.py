from django.urls import path

from .views import OverviewView, PublicStatsView, SeasonStatsView

urlpatterns = [
    path("overview/", OverviewView.as_view(), name="statistics-overview"),
    path("season/", SeasonStatsView.as_view(), name="statistics-season"),
    path("public/", PublicStatsView.as_view(), name="statistics-public"),
]

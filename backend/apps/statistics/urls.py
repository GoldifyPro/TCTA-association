from django.urls import path

from .views import OverviewView, PublicStatsView

urlpatterns = [
    path("overview/", OverviewView.as_view(), name="statistics-overview"),
    path("public/", PublicStatsView.as_view(), name="statistics-public"),
]

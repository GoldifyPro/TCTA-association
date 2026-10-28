from django.urls import path

from .views import CatalogueDetailView, CatalogueListView

urlpatterns = [
    path("", CatalogueListView.as_view(), name="catalogue"),
    path("<int:pk>/", CatalogueDetailView.as_view(), name="catalogue-detail"),
]

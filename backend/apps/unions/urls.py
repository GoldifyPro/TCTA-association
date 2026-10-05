from django.urls import path

from .views import UnionDetailView, UnionListView

urlpatterns = [
    path("", UnionListView.as_view(), name="unions"),
    path("<int:pk>/", UnionDetailView.as_view(), name="union-detail"),
]

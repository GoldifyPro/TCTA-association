from django.urls import path

from .views import ClaimActionView, ClaimListCreateView, MyClaimListView

urlpatterns = [
    path("", ClaimListCreateView.as_view(), name="claim-list"),
    path("mine/", MyClaimListView.as_view(), name="my-claims"),
    path("<str:claim_id>/history/", ClaimActionView.as_view(), name="claim-history"),
]

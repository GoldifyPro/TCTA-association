from django.urls import path

from .views import (
    ClaimActionView,
    ClaimAttachmentView,
    ClaimListCreateView,
    ClaimReplyView,
    MyClaimListView,
    MyClaimsSeenView,
)

urlpatterns = [
    path("", ClaimListCreateView.as_view(), name="claim-list"),
    path("mine/", MyClaimListView.as_view(), name="my-claims"),
    path("mine/seen/", MyClaimsSeenView.as_view(), name="my-claims-seen"),
    path("attachments/<int:pk>/", ClaimAttachmentView.as_view(), name="claim-attachment"),
    path("<str:claim_id>/history/", ClaimActionView.as_view(), name="claim-history"),
    path("<str:claim_id>/replies/", ClaimReplyView.as_view(), name="claim-replies"),
]

from django.urls import path

from . import application_views as applications
from .views import (
    MemberDetailView,
    MemberExportView,
    MyDocumentFileView,
    MyDocumentsView,
    MyProfileView,
    RecordRenewalView,
    ResetPasswordView,
    ReviewRenewalView,
    TraderListView,
)

urlpatterns = [
    path("", TraderListView.as_view(), name="trader-list"),
    path("me/", MyProfileView.as_view(), name="my-profile"),
    path("export/", MemberExportView.as_view(), name="member-export"),
    # Membership applications (before the member routes, whose <member_id> would swallow them).
    path("applications/", applications.ApplicationListCreateView.as_view(), name="application-list"),
    path("applications/status/", applications.ApplicationStatusView.as_view(), name="application-status"),
    path("applications/receipts/", applications.ReceiptSubmitView.as_view(), name="application-receipt-submit"),
    path(
        "applications/<str:kind>/<int:pk>/",
        applications.ApplicationFileView.as_view(),
        name="application-file",
    ),
    path(
        "applications/<str:application_id>/",
        applications.ApplicationDetailView.as_view(),
        name="application-detail",
    ),
    path(
        "applications/<str:application_id>/documents/<int:document_id>/check/",
        applications.CheckDocumentView.as_view(),
        name="application-check-document",
    ),
    path(
        "applications/<str:application_id>/approve/",
        applications.ApproveApplicationView.as_view(),
        name="application-approve",
    ),
    path(
        "applications/<str:application_id>/reject/",
        applications.RejectApplicationView.as_view(),
        name="application-reject",
    ),
    path(
        "applications/<str:application_id>/receipts/<int:receipt_id>/confirm/",
        applications.ReviewReceiptView.as_view(),
        name="application-receipt-confirm",
    ),
    path(
        "applications/<str:application_id>/receipts/<int:receipt_id>/reject/",
        applications.ReviewReceiptView.as_view(decision="REJECTED"),
        name="application-receipt-reject",
    ),
    path(
        "applications/<str:application_id>/activate/",
        applications.ActivateApplicationView.as_view(),
        name="application-activate",
    ),
    path("me/documents/", MyDocumentsView.as_view(), name="my-documents"),
    path("me/documents/<int:pk>/", MyDocumentFileView.as_view(), name="my-document-file"),
    path("<str:member_id>/", MemberDetailView.as_view(), name="member-detail"),
    path("<str:member_id>/reset-password/", ResetPasswordView.as_view(), name="member-reset-password"),
    path("<str:member_id>/renewals/", RecordRenewalView.as_view(), name="member-renewal-record"),
    path(
        "<str:member_id>/renewals/<int:receipt_id>/confirm/",
        ReviewRenewalView.as_view(),
        name="member-renewal-confirm",
    ),
    path(
        "<str:member_id>/renewals/<int:receipt_id>/reject/",
        ReviewRenewalView.as_view(decision="REJECTED"),
        name="member-renewal-reject",
    ),
]

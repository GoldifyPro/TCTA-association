from django.urls import path

from .views import MyCertificatesView, VerifyCertificateView

urlpatterns = [
    path("mine/", MyCertificatesView.as_view(), name="my-certificates"),
    path("verify/<str:number>/", VerifyCertificateView.as_view(), name="verify-certificate"),
]

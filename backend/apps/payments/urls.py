from django.urls import path

from .views import MyPaymentsView, PaymentSettingsView, RenewalView

urlpatterns = [
    path("settings/", PaymentSettingsView.as_view(), name="payment-settings"),
    path("mine/", MyPaymentsView.as_view(), name="my-payments"),
    path("renewal/", RenewalView.as_view(), name="my-renewal"),
]

from django.urls import path

from .views import MyPaymentsView, PaymentSettingsView

urlpatterns = [
    path("settings/", PaymentSettingsView.as_view(), name="payment-settings"),
    path("mine/", MyPaymentsView.as_view(), name="my-payments"),
]

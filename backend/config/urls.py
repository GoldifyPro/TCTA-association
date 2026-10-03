"""
TCTA Backend - Main URL Configuration
"""
from django.contrib import admin
from django.conf import settings
from django.conf.urls.static import static
from django.urls import path, include
from rest_framework.routers import DefaultRouter

urlpatterns = [
    # Admin
    path("admin/", admin.site.urls),

    # API endpoints (to be added)
    path("api/auth/", include("apps.auth.urls", namespace="auth")),
    path("api/traders/", include("apps.traders.urls", namespace="traders")),
    path("api/auctions/", include("apps.auctions.urls", namespace="auctions")),
    path("api/certificates/", include("apps.certificates.urls", namespace="certificates")),
    path("api/unions/", include("apps.unions.urls", namespace="unions")),
    path("api/payments/", include("apps.payments.urls", namespace="payments")),
    path("api/bulletins/", include("apps.bulletins.urls", namespace="bulletins")),
    path("api/statistics/", include("apps.statistics.urls", namespace="statistics")),
]

# Debug toolbar (development only)
if settings.DEBUG:
    urlpatterns += [path("__debug__/", include("django_debug_toolbar.urls"))]

# Serve media files in development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)

from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path

from apps.auctions.views import UnionSalesView

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/", include("apps.accounts.urls")),
    path("api/traders/", include("apps.traders.urls")),
    path("api/claims/", include("apps.claims.urls")),
    path("api/payments/", include("apps.payments.urls")),
    path("api/unions/", include("apps.unions.urls")),
    path("api/auctions/", include("apps.auctions.urls")),
    path("api/statistics/union-sales/", UnionSalesView.as_view(), name="union-sales"),
    path("api/statistics/", include("apps.statistics.urls")),
    path("api/news/", include("apps.content.urls")),
    path("api/events/", include("apps.content.event_urls")),
    path("api/bulletins/", include("apps.content.bulletin_urls")),
    path("api/contact/", include("apps.content.contact_urls")),
    path("api/staff/", include("apps.accounts.staff_urls")),
    path("api/site/", include("apps.content.site_urls")),
    path("api/catalogue/", include("apps.content.catalogue_urls")),
    path("api/certificates/", include("apps.certificates.urls")),
    path("api/team/", include("apps.content.team_urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    if "debug_toolbar" in settings.INSTALLED_APPS:
        urlpatterns += [path("__debug__/", include("debug_toolbar.urls"))]

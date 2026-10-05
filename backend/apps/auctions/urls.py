from django.urls import path

from .views import (
    AuctionCatalogueView,
    AuctionCreateView,
    AuctionDetailView,
    AuctionImportView,
    AuctionListView,
    AuctionTemplateView,
    AuctionTimetableDetailView,
    AuctionTimetableFileView,
    AuctionTimetableListView,
)

urlpatterns = [
    path("", AuctionCreateView.as_view(), name="auctions"),
    path("upcoming/", AuctionListView.as_view(scope="upcoming"), name="auctions-upcoming"),
    path("ongoing/", AuctionListView.as_view(scope="ongoing"), name="auctions-ongoing"),
    path("completed/", AuctionListView.as_view(scope="completed"), name="auctions-completed"),
    path("template/", AuctionTemplateView.as_view(), name="auction-template"),
    path("import/", AuctionImportView.as_view(), name="auction-import"),
    path("timetables/", AuctionTimetableListView.as_view(), name="auction-timetables"),
    path("timetables/<int:pk>/", AuctionTimetableDetailView.as_view(), name="auction-timetable"),
    path("timetables/<int:pk>/file/", AuctionTimetableFileView.as_view(), name="auction-timetable-file"),
    path("<int:pk>/", AuctionDetailView.as_view(), name="auction-detail"),
    path("<int:pk>/catalogue/", AuctionCatalogueView.as_view(), name="auction-catalogue"),
]

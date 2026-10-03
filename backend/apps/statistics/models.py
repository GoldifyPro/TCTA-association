"""
Statistics and metrics models
"""
from django.db import models
from django.contrib.postgres.fields import ArrayField


class CachedMetric(models.Model):
    """Cached dashboard metrics"""

    METRIC_TYPES = [
        ("ACTIVE_TRADERS", "Active Traders"),
        ("TOTAL_AUCTIONS", "Total Auctions"),
        ("COMPLETED_AUCTIONS", "Completed Auctions"),
        ("TOTAL_VOLUME", "Total Volume"),
        ("MARKET_VALUE", "Market Value"),
        ("AVERAGE_PRICE", "Average Price"),
        ("MEMBER_GROWTH", "Member Growth"),
        ("PAYMENT_SUCCESS", "Payment Success Rate"),
        ("TOP_ASSOCIATIONS", "Top Associations"),
        ("MARKET_SHARE", "Market Share"),
        ("MONTHLY_SALES", "Monthly Sales"),
        ("REGION_BREAKDOWN", "Region Breakdown"),
    ]

    metric_type = models.CharField(max_length=50, choices=METRIC_TYPES, unique=True)
    value = models.DecimalField(max_digits=15, decimal_places=2, default=0)

    # For trend data
    trend = models.CharField(max_length=10, choices=[("UP", "Up"), ("DOWN", "Down"), ("STABLE", "Stable")], default="STABLE")
    trend_percentage = models.DecimalField(max_digits=5, decimal_places=2, default=0)

    # Color for dashboard display
    color = models.CharField(max_length=7, default="#1B3D2B")  # Hex color code

    # For detailed/historical data
    detail_data = models.JSONField(default=dict, blank=True)

    # Metadata
    last_updated = models.DateTimeField(auto_now=True)
    updated_by = models.CharField(max_length=50, default="system")  # Task name or user

    class Meta:
        verbose_name = "Cached Metric"
        verbose_name_plural = "Cached Metrics"
        ordering = ["metric_type"]

    def __str__(self) -> str:
        return f"{self.get_metric_type_display()}: {self.value}"

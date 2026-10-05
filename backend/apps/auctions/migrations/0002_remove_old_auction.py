from django.db import migrations


class Migration(migrations.Migration):
    """The first draft (live bids, free-text association) never held real data; 0003 replaces it."""

    dependencies = [
        ("auctions", "0001_initial"),
    ]

    operations = [
        migrations.DeleteModel(name="Bid"),
        migrations.DeleteModel(name="Auction"),
    ]

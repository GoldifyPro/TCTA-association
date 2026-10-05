from django.db import migrations, models

# Official websites we could open and confirm (2026-10).
WEBSITES = {"MAMCU": "https://mamcu.or.tz/", "KYECU": "https://kyecultd.co.tz/"}


def add_websites(apps, schema_editor):
    Union = apps.get_model("unions", "Union")
    for name, website in WEBSITES.items():
        Union.objects.filter(name=name, website="").update(website=website)


class Migration(migrations.Migration):
    dependencies = [
        ("unions", "0003_seed_unions"),
    ]

    operations = [
        migrations.AddField(
            model_name="union",
            name="website",
            field=models.URLField(blank=True, help_text="Official website, if any."),
        ),
        migrations.RunPython(add_websites, migrations.RunPython.noop),
    ]

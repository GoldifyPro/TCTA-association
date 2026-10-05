from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("unions", "0001_initial"),
    ]

    operations = [
        migrations.RenameField(model_name="union", old_name="members_count", new_name="member_count"),
        migrations.AlterField(
            model_name="union",
            name="member_count",
            field=models.PositiveIntegerField(
                blank=True, help_text="Member AMCOS (primary societies). Leave blank if unknown.", null=True
            ),
        ),
        migrations.RemoveField(model_name="union", name="country"),
        migrations.RemoveField(model_name="union", name="logo"),
        migrations.AddField(
            model_name="union",
            name="full_name",
            field=models.CharField(blank=True, max_length=255),
        ),
        migrations.AddField(
            model_name="union",
            name="is_active",
            field=models.BooleanField(default=True, help_text="Hidden from members when off."),
        ),
        migrations.AlterField(
            model_name="union",
            name="name",
            field=models.CharField(help_text="Short name, e.g. TANECU.", max_length=50, unique=True),
        ),
        migrations.AlterField(
            model_name="union",
            name="location",
            field=models.CharField(help_text="Districts or area it covers.", max_length=255),
        ),
        migrations.AlterField(
            model_name="union",
            name="contact_phone",
            field=models.CharField(blank=True, max_length=30),
        ),
    ]

from django.db import migrations

# The unions the client shared (spellings checked online, 2026-10). Member AMCOS counts are left
# blank for admins to fill in; full names we could not confirm are left blank too.
UNIONS = [
    ("CORECU", "Coast Region Cooperative Union", "Pwani", "Pwani"),
    ("KYECU", "Kyela Cooperative Union", "Mbeya", "Kyela, Mbeya"),
    ("LINDI MWAMBAO", "Lindi Mwambao Cooperative Union", "Lindi", "Lindi Lulu and Kilwa"),
    ("MAMCU", "Masasi and Mtwara Cooperative Union", "Mtwara", "Mtwara, Masasi, Nanyumbu"),
    ("MOFACU", "Morogoro Farmers Cooperative Union", "Morogoro", "Morogoro"),
    ("RUNALI", "Ruangwa, Nachingwea and Liwale Cooperative Union", "Lindi", "Ruangwa, Nachingwea, Liwale"),
    ("SIFACU", "Singida Farmers Cooperative Union", "Singida", "Singida"),
    ("TAMCU", "Tunduru Agricultural Marketing Cooperative Union", "Ruvuma", "Tunduru"),
    ("TANECU", "Tandahimba and Newala Cooperative Union", "Mtwara", "Tandahimba, Newala"),
    ("TARECU", "", "Tanga", "Tanga"),
]


def seed(apps, schema_editor):
    Union = apps.get_model("unions", "Union")
    for name, full_name, region, location in UNIONS:
        Union.objects.get_or_create(
            name=name, defaults={"full_name": full_name, "region": region, "location": location}
        )


class Migration(migrations.Migration):
    dependencies = [
        ("unions", "0002_union_details"),
    ]

    operations = [
        migrations.RunPython(seed, migrations.RunPython.noop),
    ]

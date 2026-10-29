from django.db import migrations

# What the Team page showed before it was managed in the dashboard: the posts and their descriptions,
# with the names left for admins to fill in.
LEADERSHIP = [
    (
        "Chairperson",
        "CHAIRPERSON",
        "The Chairperson leads the TCTA Leadership Council and provides strategic direction for the association. "
        "The Chairperson is elected by members and serves as the primary representative of TCTA in dealings with "
        "external stakeholders, government authorities and industry bodies.",
    ),
    (
        "General Secretary",
        "SECRETARY",
        "The General Secretary is responsible for the administrative and operational affairs of TCTA. They maintain "
        "records, coordinate communications, support the Leadership Council and ensure that the association operates "
        "in accordance with its constitution.",
    ),
    (
        "Treasurer",
        "",
        "The Treasurer is responsible for TCTA's financial management, including member fee collection, expenditure "
        "oversight and financial reporting. The Treasurer ensures that association funds are managed transparently "
        "and in the interests of members.",
    ),
]
SECRETARIAT = [
    ("Executive Coordinator", "Coordinates TCTA's day-to-day operations, member communications and programme delivery."),
    ("Membership & Administration", "Manages membership registration, records, renewals and member database."),
    ("One-Stop Centre", "Receives and processes member claims and issues through the One-Stop Centre."),
    ("Finance & Accounts", "Manages financial records, payment processing and financial reporting."),
    ("Communications", "Handles TCTA communications, announcements and member information."),
]


def seed(apps, schema_editor):
    TeamMember = apps.get_model("content", "TeamMember")
    if TeamMember.objects.exists():
        return
    for order, (role, signs_as, bio) in enumerate(LEADERSHIP, start=1):
        TeamMember.objects.create(role=role, group="LEADERSHIP", bio=bio, order=order, signs_as=signs_as)
    for order, (role, bio) in enumerate(SECRETARIAT, start=1):
        TeamMember.objects.create(role=role, group="SECRETARIAT", bio=bio, order=order)


class Migration(migrations.Migration):
    dependencies = [("content", "0011_team_members")]

    operations = [migrations.RunPython(seed, migrations.RunPython.noop)]

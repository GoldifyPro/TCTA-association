import re

from rest_framework import serializers

from apps.email_check import domain_problem
from apps.uploads import file_problem

from .models import (
    CatalogueProduct,
    ContactMessage,
    ContactReply,
    Event,
    MarketBulletin,
    NewsPost,
    ReplyTemplate,
    SiteSettings,
    TeamMember,
)


class NewsPostSerializer(serializers.ModelSerializer):
    """A post as the website and the dashboards show it. Files are linked through the API."""

    image_url = serializers.SerializerMethodField()
    attachment_url = serializers.SerializerMethodField()
    attachment_name = serializers.SerializerMethodField()

    class Meta:
        model = NewsPost
        fields = [
            "id",
            "title",
            "category",
            "summary",
            "body",
            "status",
            "published_on",
            "image_url",
            "attachment_url",
            "attachment_name",
        ]

    def get_image_url(self, post: NewsPost) -> str | None:
        return f"/api/news/{post.pk}/image/" if post.image else None

    def get_attachment_url(self, post: NewsPost) -> str | None:
        return f"/api/news/{post.pk}/attachment/" if post.attachment else None

    def get_attachment_name(self, post: NewsPost) -> str:
        return post.attachment.name.rsplit("/", 1)[-1] if post.attachment else ""


class NewsPostWriteSerializer(NewsPostSerializer):
    """What admins send (multipart when adding files); `remove_image`/`remove_attachment` clear them."""

    image = serializers.FileField(write_only=True, required=False)
    attachment = serializers.FileField(write_only=True, required=False)
    remove_image = serializers.BooleanField(write_only=True, required=False, default=False)
    remove_attachment = serializers.BooleanField(write_only=True, required=False, default=False)

    class Meta(NewsPostSerializer.Meta):
        fields = [*NewsPostSerializer.Meta.fields, "image", "attachment", "remove_image", "remove_attachment"]

    def validate_image(self, upload):
        if problem := file_problem(upload, images_only=True):
            raise serializers.ValidationError(problem)
        return upload

    def validate_attachment(self, upload):
        if problem := file_problem(upload):
            raise serializers.ValidationError(problem)
        return upload

    def validate_title(self, value: str) -> str:
        if not value.strip():
            raise serializers.ValidationError("Give the post a title.")
        return value.strip()

    def validate_summary(self, value: str) -> str:
        if not value.strip():
            raise serializers.ValidationError("Write a short summary for the news card.")
        return value.strip()

    def save(self, **kwargs):
        remove_image = self.validated_data.pop("remove_image", False)
        remove_attachment = self.validated_data.pop("remove_attachment", False)
        post = super().save(**kwargs)
        changed = []
        if remove_image and post.image and "image" not in self.validated_data:
            post.image.delete(save=False)
            changed.append("image")
        if remove_attachment and post.attachment and "attachment" not in self.validated_data:
            post.attachment.delete(save=False)
            changed.append("attachment")
        if changed:
            post.save(update_fields=changed)
        return post


class EventSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = Event
        fields = [
            "id",
            "title",
            "type",
            "location",
            "start_date",
            "end_date",
            "date_confirmed",
            "description",
            "booth",
            "contact",
            "registration_open",
            "status",
            "image_url",
        ]

    def get_image_url(self, event: Event) -> str | None:
        return f"/api/events/{event.pk}/image/" if event.image else None


class EventWriteSerializer(EventSerializer):
    image = serializers.FileField(write_only=True, required=False)
    remove_image = serializers.BooleanField(write_only=True, required=False, default=False)

    class Meta(EventSerializer.Meta):
        fields = [*EventSerializer.Meta.fields, "image", "remove_image"]

    def validate_image(self, upload):
        if problem := file_problem(upload, images_only=True):
            raise serializers.ValidationError(problem)
        return upload

    def validate_title(self, value: str) -> str:
        if not value.strip():
            raise serializers.ValidationError("Give the event a title.")
        return value.strip()

    def validate(self, attrs):
        start = attrs.get("start_date", getattr(self.instance, "start_date", None))
        end = attrs.get("end_date", getattr(self.instance, "end_date", None))
        if start and end and end < start:
            raise serializers.ValidationError({"end_date": ["The end date cannot be before the start date."]})
        return attrs

    def save(self, **kwargs):
        remove_image = self.validated_data.pop("remove_image", False)
        event = super().save(**kwargs)
        if remove_image and event.image and "image" not in self.validated_data:
            event.image.delete(save=False)
            event.save(update_fields=["image"])
        return event


class MarketBulletinSerializer(serializers.ModelSerializer):
    pdf_url = serializers.SerializerMethodField()
    pdf_name = serializers.SerializerMethodField()

    class Meta:
        model = MarketBulletin
        fields = [
            "id",
            "issue_number",
            "title",
            "period",
            "summary",
            "content",
            "status",
            "published_on",
            "pdf_url",
            "pdf_name",
        ]

    def get_pdf_url(self, bulletin: MarketBulletin) -> str | None:
        return f"/api/bulletins/{bulletin.pk}/pdf/" if bulletin.pdf else None

    def get_pdf_name(self, bulletin: MarketBulletin) -> str:
        return bulletin.pdf.name.rsplit("/", 1)[-1] if bulletin.pdf else ""


class MarketBulletinWriteSerializer(MarketBulletinSerializer):
    pdf = serializers.FileField(write_only=True, required=False)
    remove_pdf = serializers.BooleanField(write_only=True, required=False, default=False)

    class Meta(MarketBulletinSerializer.Meta):
        fields = [*MarketBulletinSerializer.Meta.fields, "pdf", "remove_pdf"]

    def validate_pdf(self, upload):
        if not upload.name.lower().endswith(".pdf"):
            raise serializers.ValidationError(f"{upload.name}: the bulletin must be a PDF.")
        if problem := file_problem(upload):
            raise serializers.ValidationError(problem)
        return upload

    def validate_title(self, value: str) -> str:
        if not value.strip():
            raise serializers.ValidationError("Give the bulletin a title.")
        return value.strip()

    def validate_summary(self, value: str) -> str:
        if not value.strip():
            raise serializers.ValidationError("Write a short summary for the bulletin list.")
        return value.strip()

    def save(self, **kwargs):
        remove_pdf = self.validated_data.pop("remove_pdf", False)
        bulletin = super().save(**kwargs)
        if remove_pdf and bulletin.pdf and "pdf" not in self.validated_data:
            bulletin.pdf.delete(save=False)
            bulletin.save(update_fields=["pdf"])
        return bulletin


class ContactMessageSerializer(serializers.ModelSerializer):
    """The public form. `website` is a trap for spam robots: people never see it, so it must stay empty."""

    website = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = ContactMessage
        fields = ["name", "email", "phone", "subject", "message", "website"]

    def validate_name(self, value: str) -> str:
        if not value.strip():
            raise serializers.ValidationError("Enter your name.")
        # On one line: the name goes into the subject of TCTA's notice and of replies.
        return " ".join(value.split())

    def validate_email(self, value: str) -> str:
        # A mistyped domain would leave TCTA unable to answer: say so while the visitor can still fix it.
        problem = domain_problem(value)
        if problem:
            raise serializers.ValidationError(f"{problem} Please check it.")
        return value

    def validate_message(self, value: str) -> str:
        if not value.strip():
            raise serializers.ValidationError("Write your message.")
        return value.strip()


def _name(user) -> str:
    return (user.get_full_name() or user.email) if user else ""


class ContactReplySerializer(serializers.ModelSerializer):
    sent_by_name = serializers.SerializerMethodField()

    class Meta:
        model = ContactReply
        fields = ["id", "body", "sent_by_name", "sent_at"]

    def get_sent_by_name(self, reply: ContactReply) -> str:
        return _name(reply.sent_by)


class ContactMessageAdminSerializer(serializers.ModelSerializer):
    handled_by_name = serializers.SerializerMethodField()
    deleted = serializers.BooleanField(required=False, write_only=True)
    deleted_by_name = serializers.SerializerMethodField()
    replies = ContactReplySerializer(many=True, read_only=True)

    class Meta:
        model = ContactMessage
        fields = [
            "id",
            "name",
            "email",
            "phone",
            "subject",
            "message",
            "received_at",
            "handled",
            "handled_by_name",
            "handled_at",
            "note",
            "deleted",
            "deleted_at",
            "deleted_by_name",
            "replies",
        ]
        read_only_fields = ["name", "email", "phone", "subject", "message", "received_at", "handled_at", "deleted_at"]

    def get_handled_by_name(self, message: ContactMessage) -> str:
        return _name(message.handled_by)

    def get_deleted_by_name(self, message: ContactMessage) -> str:
        return _name(message.deleted_by)


class ContactReplyWriteSerializer(serializers.Serializer):
    body = serializers.CharField(max_length=10000, error_messages={"blank": "Write your reply."})
    # How many replies the admin's screen showed, to catch two admins answering the same message at once.
    replies_seen = serializers.IntegerField(required=False, min_value=0)


class ReplyTemplateSerializer(serializers.ModelSerializer):
    class Meta:
        model = ReplyTemplate
        fields = ["id", "title", "body"]

    def validate_title(self, value: str) -> str:
        if not value.strip():
            raise serializers.ValidationError("Give it a short title.")
        return value.strip()


class SiteSettingsSerializer(serializers.ModelSerializer):
    """Frontend `SiteSettings`: TCTA's name and contact details. Public read, admin edit."""

    # Printed under the certificates' signature lines: whoever on the Team page signs as each.
    chairperson_name = serializers.SerializerMethodField()
    secretary_name = serializers.SerializerMethodField()

    class Meta:
        model = SiteSettings
        fields = [
            "organization_name",
            "contact_email",
            "phone",
            "whatsapp",
            "address",
            "chairperson_name",
            "secretary_name",
        ]

    def get_chairperson_name(self, _settings) -> str:
        return TeamMember.signer(TeamMember.Signs.CHAIRPERSON)

    def get_secretary_name(self, _settings) -> str:
        return TeamMember.signer(TeamMember.Signs.SECRETARY)

    def validate_organization_name(self, value: str) -> str:
        if not value.strip():
            raise serializers.ValidationError("Enter the organization's name.")
        return value.strip()

    def validate_phone(self, value: str) -> str:
        if value and not re.fullmatch(r"[+\d][\d\s()-]{5,}", value.strip()):
            raise serializers.ValidationError("Enter a phone number, e.g. +255 23 233 3000.")
        return value.strip()

    def validate_whatsapp(self, value: str) -> str:
        # wa.me needs the full international number: "0754 ..." alone would reach the wrong person.
        value = value.strip()
        if value and (value[0] not in "+123456789" or not 9 <= len(re.sub(r"\D", "", value)) <= 15):
            raise serializers.ValidationError("Enter the number with the country code, e.g. +255 754 000 000.")
        return value


class MembersGroupSerializer(serializers.ModelSerializer):
    """Frontend `MembersGroup`: the members' WhatsApp group invite link. Admins only: it is never public."""

    class Meta:
        model = SiteSettings
        fields = ["members_group_link"]

    def validate_members_group_link(self, value: str) -> str:
        value = value.strip()
        if value and not re.fullmatch(r"https://chat\.whatsapp\.com/[A-Za-z0-9]+/?(\?.*)?", value):
            raise serializers.ValidationError(
                "Paste the group's invite link, e.g. https://chat.whatsapp.com/AbC123… "
                "(WhatsApp › Group info › Invite via link)."
            )
        return value


class CatalogueProductSerializer(serializers.ModelSerializer):
    """Frontend `CatalogueProduct`: a Sales Catalogue row."""

    available_tonnes = serializers.DecimalField(max_digits=10, decimal_places=3, coerce_to_string=False, min_value=0)

    class Meta:
        model = CatalogueProduct
        fields = ["id", "name", "category", "grade", "price_per_kg", "available_tonnes", "status"]

    def validate_name(self, value: str) -> str:
        if not value.strip():
            raise serializers.ValidationError("Enter the product's name.")
        return value.strip()

    def validate_category(self, value: str) -> str:
        if not value.strip():
            raise serializers.ValidationError("Enter a category.")
        return value.strip()

    def validate_price_per_kg(self, value: int) -> int:
        if value < 1:
            raise serializers.ValidationError("Enter the price in TZS per kg.")
        return value


class TeamMemberSerializer(serializers.ModelSerializer):
    """Frontend `TeamMember`: one person on the Team page; the photo is served through the API."""

    photo_url = serializers.SerializerMethodField()

    class Meta:
        model = TeamMember
        fields = ["id", "name", "role", "group", "bio", "order", "is_visible", "signs_as", "photo_url"]

    def get_photo_url(self, member: TeamMember) -> str | None:
        return f"/api/team/{member.pk}/photo/?v={int(member.updated_at.timestamp())}" if member.photo else None


class TeamMemberWriteSerializer(TeamMemberSerializer):
    """What admins send (multipart when adding a photo); `remove_photo` clears it."""

    photo = serializers.FileField(write_only=True, required=False)
    remove_photo = serializers.BooleanField(write_only=True, required=False, default=False)

    class Meta(TeamMemberSerializer.Meta):
        fields = [*TeamMemberSerializer.Meta.fields, "photo", "remove_photo"]
        # `save` moves a signature title from whoever had it, so the one-signer rule is never hit here.
        validators = []
        extra_kwargs = {"signs_as": {"validators": []}}

    def validate_photo(self, upload):
        if problem := file_problem(upload, images_only=True):
            raise serializers.ValidationError(problem)
        return upload

    def validate_role(self, value: str) -> str:
        if not value.strip():
            raise serializers.ValidationError("Give the role, e.g. Chairperson.")
        return value.strip()

    def validate_name(self, value: str) -> str:
        return value.strip()

    def save(self, **kwargs):
        remove_photo = self.validated_data.pop("remove_photo", False)
        signs_as = self.validated_data.get("signs_as")
        # Only one person signs as each title: choosing someone moves it from whoever had it.
        if signs_as:
            TeamMember.objects.filter(signs_as=signs_as).exclude(pk=getattr(self.instance, "pk", None)).update(
                signs_as=""
            )
        member = super().save(**kwargs)
        if remove_photo and member.photo and "photo" not in self.validated_data:
            member.photo.delete(save=False)
            member.save(update_fields=["photo", "updated_at"])
        return member

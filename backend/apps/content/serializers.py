from rest_framework import serializers

from apps.uploads import file_problem

from .models import ContactMessage, Event, MarketBulletin, NewsPost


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
        return value.strip()

    def validate_message(self, value: str) -> str:
        if not value.strip():
            raise serializers.ValidationError("Write your message.")
        return value.strip()


class ContactMessageAdminSerializer(serializers.ModelSerializer):
    handled_by_name = serializers.SerializerMethodField()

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
        ]
        read_only_fields = ["name", "email", "phone", "subject", "message", "received_at", "handled_at"]

    def get_handled_by_name(self, message: ContactMessage) -> str:
        user = message.handled_by
        return (user.get_full_name() or user.email) if user else ""

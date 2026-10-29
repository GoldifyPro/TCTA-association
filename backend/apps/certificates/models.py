from django.db import models
from django.utils import timezone


class Certificate(models.Model):
    """A certificate issued to a member: one Certificate of Membership, and a Certificate of Clearance for
    each membership year paid. Issued by the system (`issue.ensure_certificates`), never typed in."""

    class Kind(models.TextChoices):
        MEMBERSHIP = "MEMBERSHIP", "Certificate of Membership"
        CLEARANCE = "CLEARANCE", "Certificate of Clearance"

    number = models.CharField(max_length=30, unique=True, editable=False)
    trader = models.ForeignKey("traders.Trader", on_delete=models.CASCADE, related_name="certificates")
    kind = models.CharField(max_length=20, choices=Kind.choices)
    business_name = models.CharField(max_length=255, help_text="The name printed on it, as it was when issued.")
    issued_on = models.DateField(default=timezone.localdate)
    valid_until = models.DateField(
        null=True, blank=True, help_text="Clearance: the end of the membership year it covers."
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-issued_on", "-id"]

    def __str__(self) -> str:
        return f"{self.number} ({self.get_kind_display()}, {self.business_name})"

    def save(self, *args, **kwargs):
        if not self.number:
            self.number = self.next_number(self.issued_on.year)
        super().save(*args, **kwargs)

    @staticmethod
    def next_number(year: int) -> str:
        """Next number in the `TCTA-CERT-<year>-<00001>` sequence (both kinds share it)."""
        prefix = f"TCTA-CERT-{year}-"
        last = (
            Certificate.objects.filter(number__startswith=prefix)
            .order_by("-number")
            .values_list("number", flat=True)
            .first()
        )
        return f"{prefix}{(int(last.removeprefix(prefix)) + 1 if last else 1):05d}"

    @property
    def ends_on(self):
        """The last day it is valid: the clearance's year, or the membership's current end."""
        return self.valid_until if self.kind == self.Kind.CLEARANCE else self.trader.membership_end

    @property
    def invalid_reason(self) -> str:
        """Why it is not valid today ('' when it is). It follows the member: a suspended or expelled member's
        certificates stop being valid at once, without anyone revoking them."""
        status = self.trader.status
        if status == "BLOCKED":
            return "The member has been expelled from TCTA."
        if status == "SUSPENDED":
            return "The membership is suspended."
        if status != "ACTIVE":
            return "The membership is not active."
        if timezone.localdate() > self.ends_on:
            if self.kind == self.Kind.CLEARANCE:
                return f"This clearance expired on {self.ends_on:%d %B %Y}."
            return f"The membership ended on {self.ends_on:%d %B %Y} and has not been renewed."
        return ""

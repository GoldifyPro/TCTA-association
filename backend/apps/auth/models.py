"""
Authentication models
"""
from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """Extended Django User model"""

    ROLE_CHOICES = [
        ("ADMIN", "Administrator"),
        ("MEMBER", "Member/Trader"),
    ]

    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default="MEMBER")
    phone = models.CharField(max_length=20, blank=True)
    is_email_verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "User"
        verbose_name_plural = "Users"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.email} ({self.get_role_display()})"

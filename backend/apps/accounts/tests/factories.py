import factory

from apps.accounts.models import User

DEFAULT_PASSWORD = "Korosho-2026!"


class UserFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = User
        skip_postgeneration_save = True

    email = factory.Sequence(lambda n: f"user{n}@example.com")
    role = User.Role.MEMBER
    is_active = True

    @factory.post_generation
    def password(self, create, extracted, **kwargs):
        self.set_password(extracted or DEFAULT_PASSWORD)
        if create:
            self.save(update_fields=["password"])


class AdminFactory(UserFactory):
    role = User.Role.ADMIN


class TraderFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = "traders.Trader"

    user = factory.SubFactory(UserFactory)
    business_name = factory.Sequence(lambda n: f"Cashew Traders {n} Ltd")
    contact_person = "Ahmed Hassan"
    business_phone = "+255 654 321 098"
    location = "Mtwara"
    status = "ACTIVE"

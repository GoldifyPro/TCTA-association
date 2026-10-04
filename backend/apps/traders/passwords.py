import secrets

# No 0/O, 1/l/I: the password is often read out over the phone.
ALPHABET = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"


def generate_temporary_password() -> str:
    """Twelve random characters in three groups, e.g. `Xk7m-P2qd-9tRw`."""
    return "-".join("".join(secrets.choice(ALPHABET) for _ in range(4)) for _ in range(3))

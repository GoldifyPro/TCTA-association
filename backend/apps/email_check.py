"""
Whether an email address can receive mail at all: its domain must exist and accept email (MX record, or an
A/AAAA record as a fallback). This catches typos such as "gmial.com" before anything is sent. It can't tell
whether the mailbox itself exists (amina@gmail.com vs amnia@gmail.com); only a bounce later shows that.

A slow or failing DNS lookup never blocks anyone: only a clear "this domain can't take email" does.
Off when EMAIL_DOMAIN_CHECK is False (tests).
"""

import difflib
import logging

import dns.exception
import dns.resolver
from django.conf import settings

logger = logging.getLogger(__name__)

# Providers people mistype most, for "Did you mean …?".
COMMON_DOMAINS = [
    "gmail.com",
    "yahoo.com",
    "hotmail.com",
    "outlook.com",
    "icloud.com",
    "live.com",
    "ymail.com",
    "googlemail.com",
    "yahoo.co.uk",
    "aol.com",
]


def _answers(domain: str, kind: str, resolver: dns.resolver.Resolver) -> list | None:
    """The records, [] when the domain has none of this kind, None when the domain doesn't exist."""
    try:
        return list(resolver.resolve(domain, kind))
    except dns.resolver.NXDOMAIN:
        return None
    except dns.resolver.NoAnswer:
        return []


def domain_problem(email: str) -> str:
    """A sentence explaining why the address can't receive email, or "" (fine, or couldn't tell)."""
    if not getattr(settings, "EMAIL_DOMAIN_CHECK", True):
        return ""
    domain = email.rpartition("@")[2].strip().lower().rstrip(".")
    if not domain:
        return ""
    resolver = dns.resolver.Resolver()
    resolver.lifetime = 4
    try:
        mx = _answers(domain, "MX", resolver)
        if mx is None:
            problem = f"the domain {domain} doesn't exist"
        elif mx:
            # A "null MX" (a single "." record) means the domain says it takes no email.
            if all(str(record.exchange) == "." for record in mx):
                problem = f"{domain} doesn't accept email"
            else:
                return ""
        elif _answers(domain, "A", resolver) or _answers(domain, "AAAA", resolver):
            return ""
        else:
            problem = f"{domain} can't receive email"
    except (dns.exception.DNSException, OSError):
        logger.warning("Could not check the email domain %s", domain, exc_info=True)
        return ""
    local = email.rpartition("@")[0]
    close = difflib.get_close_matches(domain, COMMON_DOMAINS, n=1, cutoff=0.75)
    hint = f" Did you mean {local}@{close[0]}?" if close else ""
    return f"This address can't receive email: {problem}.{hint}"

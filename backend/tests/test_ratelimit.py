"""Tests for backend/ratelimit.py (in-memory per-IP rate limiter)."""
import time

import pytest
from fastapi import HTTPException

from ratelimit import rate_limit


class FakeRequest:
    def __init__(self, ip="1.2.3.4"):
        self.client = type("Client", (), {"host": ip})()


# Each test uses a distinct fake IP so the module-global limiter state from
# one test never bleeds into another.
def test_allows_up_to_limit_then_blocks():
    dep = rate_limit(3, 60)
    req = FakeRequest("10.0.1.11")
    for _ in range(3):
        dep(req)  # should not raise
    with pytest.raises(HTTPException) as exc:
        dep(req)
    assert exc.value.status_code == 429


def test_ips_are_independent():
    dep = rate_limit(2, 60)
    a = FakeRequest("10.0.1.21")
    b = FakeRequest("10.0.1.22")
    dep(a)
    dep(a)
    # A is exhausted, B still has capacity
    with pytest.raises(HTTPException):
        dep(a)
    dep(b)
    dep(b)
    with pytest.raises(HTTPException):
        dep(b)


def test_window_expiry_frees_capacity():
    dep = rate_limit(2, 0.05)
    req = FakeRequest("10.0.1.31")
    dep(req)
    dep(req)
    with pytest.raises(HTTPException):
        dep(req)
    # Let the window expire, then should be allowed again
    time.sleep(0.08)
    dep(req)
    dep(req)


def test_unknown_client_ip_handled():
    dep = rate_limit(1, 60)
    req = FakeRequest("10.0.1.41")
    req.client = None
    dep(req)  # "unknown" ip, should not raise
    with pytest.raises(HTTPException):
        dep(req)

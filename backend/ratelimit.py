"""
ratelimit.py — Tiny in-memory per-IP rate limiter.

Used to protect cheap write endpoints (clipboard, heartbeat) from spam/abuse.
In-memory only: counters reset when the server restarts, which is acceptable
for a LAN media server.
"""
import threading
import time
from collections import defaultdict, deque

from fastapi import HTTPException, Request

# Upper bound on the number of tracked client buckets to keep memory bounded.
MAX_BUCKETS = 4096

_limits = defaultdict(deque)  # ip -> deque of event timestamps
_lock = threading.Lock()


def rate_limit(limit: int, window: float):
    """
    Dependency factory: allow at most `limit` calls per `window` seconds,
    per client IP.

    Returns a FastAPI dependency that raises HTTP 429 when the limit is
    exceeded.

    Usage:
        @app.post("/x")
        def x(..., _rl: None = Depends(rate_limit(10, 5))):
            ...
    """
    def dependency(request: Request):
        ip = request.client.host if request.client else "unknown"
        now = time.time()
        with _lock:
            bucket = _limits[ip]
            # Drop timestamps that have fallen outside the window.
            while bucket and now - bucket[0] > window:
                bucket.popleft()
            if len(bucket) >= limit:
                raise HTTPException(status_code=429, detail="Too many requests, slow down")
            bucket.append(now)
            # Cap the table size to avoid unbounded growth.
            if len(_limits) > MAX_BUCKETS:
                _limits.clear()
    return dependency

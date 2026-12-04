"""Tests for backend/pathsafety.py"""
import pytest

from pathsafety import safe_hls_segment


@pytest.mark.parametrize("name,expected", [
    # Valid single-level segment names
    ("seg_0001.ts", True),
    ("index.m3u8", True),
    ("a.b.ts", True),
    ("1001.ts", True),
    ("segment-00003.ts", True),
])
def test_valid_segment_names(name, expected):
    assert safe_hls_segment(name) is expected


@pytest.mark.parametrize("name", [
    "",                 # empty
    None,              # None
    "../secret.ts",     # parent traversal
    "..",              # just dots
    "dir/seg.ts",      # forward slash
    "dir\\seg.ts",      # backslash
    "seg/../../etc/passwd",  # nested traversal
])
def test_invalid_segment_names(name):
    assert safe_hls_segment(name) is False

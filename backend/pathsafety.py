"""
pathsafety.py — Small helper for validating file names used to build
filesystem paths on the server. Prevents path traversal in endpoints that
take a user-supplied file name (e.g. HLS segment names).
"""


def safe_hls_segment(file_name: str) -> bool:
    """
    Return True if `file_name` is a safe, single-level HLS segment name.

    Rejects empty names, names containing path separators, and names
    containing a parent-directory reference ("..").
    """
    if not file_name:
        return False
    if "/" in file_name or "\\" in file_name:
        return False
    if ".." in file_name:
        return False
    return True

#!/usr/bin/env python3
"""Refresh the public Facebook group card through Apify."""
from __future__ import annotations

import datetime as dt
import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

JSON_FILE = Path(__file__).resolve().parents[2] / "preview" / "social-data.json"
GROUP_ID = "611586899868948"
GROUP_URL = f"https://www.facebook.com/groups/{GROUP_ID}/"
API = (
    "https://api.apify.com/v2/acts/socialdataapi~facebook-groups-scraper"
    "/run-sync-get-dataset-items?timeout=90&maxItems=1&maxTotalChargeUsd=0.02"
)
FACEBOOK_HOSTS = {"facebook.com", "www.facebook.com", "m.facebook.com"}


def stamp() -> str:
    return dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")


def timestamp(value: object) -> dt.datetime | None:
    if isinstance(value, str):
        try:
            parsed = dt.datetime.fromisoformat(value)
            if parsed.tzinfo is not None:
                return parsed.astimezone(dt.timezone.utc)
        except (ValueError, OverflowError):
            pass
    return None


def photo_url(attachments: object) -> str | None:
    if not isinstance(attachments, list):
        return None
    for attachment in attachments:
        if not isinstance(attachment, dict):
            continue
        image = attachment.get("image")
        for value in (attachment.get("thumbnail"), image.get("uri") if isinstance(image, dict) else None):
            if isinstance(value, str):
                url = urllib.parse.urlsplit(value)
                if url.scheme == "https" and (url.hostname or "").endswith(".fbcdn.net"):
                    return value
    return None


def post_from_item(item: object) -> dict | None:
    if not isinstance(item, dict) or not isinstance(item.get("url"), str):
        return None
    url = urllib.parse.urlsplit(item["url"])
    match = re.fullmatch(rf"/groups/{GROUP_ID}/(?:posts|permalink)/([0-9]+)/?", url.path)
    date = timestamp(item.get("time")) or timestamp(item.get("date"))
    if url.scheme != "https" or url.hostname not in FACEBOOK_HOSTS or not match or date is None:
        return None
    author = item.get("user")
    name = author.get("name") if isinstance(author, dict) else None
    text = item.get("text")
    return {
        "id": match[1],
        "url": f"{GROUP_URL}posts/{match[1]}/",
        "text": text[:4000] if isinstance(text, str) else "",
        "published_at": date.isoformat(),
        "author_name": name[:100] if isinstance(name, str) else "",
        "image_url": photo_url(item.get("attachments")),
    }


def fetch_latest(token: str) -> dict | None:
    request = urllib.request.Request(
        API,
        data=json.dumps({
            "startUrls": [GROUP_URL],
            "resultsLimit": 1,
            "viewOption": "CHRONOLOGICAL",
        }).encode("utf-8"),
        headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json",
                 "Accept": "application/json"},
    )
    # Starting an Actor is billable. A timeout must not start a duplicate run.
    with urllib.request.urlopen(request, timeout=110) as response:
        rows = json.loads(response.read(1_000_000))
    if not isinstance(rows, list):
        raise ValueError("Unexpected Apify dataset format")
    posts = (post for row in rows if (post := post_from_item(row)) is not None)
    return max(posts, key=lambda post: post["published_at"], default=None)


def self_test() -> None:
    item = {
        "url": GROUP_URL + "permalink/123/?tracking=example",
        "time": "2026-11-30T10:00:00Z",
        "text": "Public group event",
        "user": {"name": "Public author"},
        "attachments": [{"image": {"uri": "https://scontent.xx.fbcdn.net/example.jpg"}}],
    }
    assert post_from_item(item) == {
        "id": "123", "url": GROUP_URL + "posts/123/", "text": "Public group event",
        "published_at": "2026-11-30T10:00:00+00:00", "author_name": "Public author",
        "image_url": "https://scontent.xx.fbcdn.net/example.jpg",
    }
    assert post_from_item({**item, "url": "https://www.facebook.com/groups/1/posts/123/"}) is None
    assert post_from_item({**item, "time": "bad date"}) is None
    assert post_from_item({"status": "limit reached"}) is None
    print("Facebook parser self-test passed.")


def main() -> int:
    if "--self-test" in sys.argv:
        self_test()
        return 0

    token = os.environ.get("APIFY_TOKEN", "").strip()
    if not token:
        print("::notice::Facebook sync skipped until the APIFY_TOKEN repository secret is added.")
        return 0

    state = json.loads(JSON_FILE.read_text(encoding="utf-8"))
    fb = state.setdefault("facebook", {})
    fb.update(type="group", url=GROUP_URL, canonical_url=GROUP_URL, last_checked=stamp())
    try:
        latest = fetch_latest(token)
        previous = timestamp((fb.get("last_post") or {}).get("published_at"))
        if latest is None:
            fb["sync_status"] = "no_visible_posts"
            print("::warning::Apify returned no usable post for this group. Previous card kept.")
        elif previous and timestamp(latest["published_at"]) < previous:
            fb["sync_status"] = "stale_result"
            print("::warning::Apify returned an older post. Previous card kept.")
        else:
            fb.update(last_post=latest, last_success=stamp(), sync_status="ok")
            print("Facebook post:", latest["url"], latest["published_at"])
    except (OSError, ValueError) as exc:
        fb["sync_status"] = "unavailable"
        reason = f"HTTP {exc.code}" if isinstance(exc, urllib.error.HTTPError) else type(exc).__name__
        print(f"::warning::Apify sync unavailable ({reason}). Previous card kept.")

    JSON_FILE.write_text(json.dumps(state, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return 0


if __name__ == "__main__":
    sys.exit(main())

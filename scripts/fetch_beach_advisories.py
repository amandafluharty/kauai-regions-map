"""Copy the Hawaii Department of Health's open Kauai water quality advisories
into beach-advisories.json for the Kauai Connect beach water map.

The Health Department's Clean Water Branch site (eha-cloud.doh.hawaii.gov/cwb)
does not let other websites read its data, so a GitHub Action runs this every
30 minutes and saves the advisories next to beach-water.js.

The file is only rewritten when the advisories change, or when the last
successful check is more than 6 hours old (so the map can show it is current
without a commit every half hour).

Standard library only, so the Action needs no installs.
"""
import html
import json
import re
import sys
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

SOURCE = "https://eha-cloud.doh.hawaii.gov/cwb/api/events?expand=locations&statuses=Open"
DETAILS = "https://eha-cloud.doh.hawaii.gov/cwb/#!/event/{id}/details/view"
OUT = Path(__file__).resolve().parent.parent / "beach-advisories.json"
KAUAI_ISLAND_ID = 2
REFRESH_AFTER = timedelta(hours=6)
POINT = re.compile(r"POINT\s*\(\s*(-?[\d.]+)\s+(-?[\d.]+)\s*\)")


def centroid(locations):
    """Average the centroids of an advisory's areas (most have one)."""
    pts = []
    for loc in locations or []:
        m = POINT.search(loc.get("centroid") or "")
        if m:
            pts.append((float(m.group(2)), float(m.group(1))))
    if not pts:
        return None, None
    lat = sum(p[0] for p in pts) / len(pts)
    lng = sum(p[1] for p in pts) / len(pts)
    return round(lat, 5), round(lng, 5)


def first_sentence(text):
    text = html.unescape(re.sub(r"<[^>]+>", " ", text or ""))
    text = re.sub(r"\s+", " ", text).strip()
    m = re.match(r"(.+?[.!?])(\s|$)", text)
    return (m.group(1) if m else text)[:300]


def is_kauai(e):
    if e.get("islandId") == KAUAI_ISLAND_ID:
        return True
    isle = e.get("island") or {}
    if (isle.get("cleanName") or "").lower() == "kauai":
        return True
    return bool(e.get("isStatewide"))


def main():
    req = urllib.request.Request(
        SOURCE,
        headers={"Accept": "application/json", "User-Agent": "kauai-connect-beach-map"},
    )
    try:
        with urllib.request.urlopen(req, timeout=45) as r:
            data = json.loads(r.read().decode("utf-8"))
        events = data["list"]
    except Exception as exc:  # keep the last good file if the state site is down
        print(f"Could not read advisories ({exc}); leaving beach-advisories.json unchanged")
        return 0

    advisories = []
    for e in events:
        if not is_kauai(e):
            continue
        lat, lng = centroid(e.get("locations"))
        advisories.append({
            "id": e.get("id"),
            "type": e.get("type") or "Advisory",
            "title": e.get("title") or "",
            "location": e.get("locationName") or "",
            "posted": e.get("postedDate"),
            "cause": None if (e.get("cause") or "").lower() in ("", "unknown") else e.get("cause"),
            "statewide": bool(e.get("isStatewide")),
            "lat": lat,
            "lng": lng,
            "summary": first_sentence(e.get("description")),
            "url": DETAILS.format(id=e.get("id")),
        })
    advisories.sort(key=lambda a: a["posted"] or "", reverse=True)

    now = datetime.now(timezone.utc)
    old = {}
    if OUT.exists():
        try:
            old = json.loads(OUT.read_text(encoding="utf-8"))
        except ValueError:
            old = {}
    same = old.get("advisories") == advisories
    try:
        last = datetime.fromisoformat(old.get("checked", "").replace("Z", "+00:00"))
    except ValueError:
        last = None
    if same and last and now - last < REFRESH_AFTER:
        print(f"No change ({len(advisories)} Kauai advisories)")
        return 0

    out = {
        "checked": now.strftime("%Y-%m-%dT%H:%M:%SZ"),
        "source": "Hawaii Department of Health, Clean Water Branch",
        "sourceUrl": "https://eha-cloud.doh.hawaii.gov/cwb/#!/landing",
        "advisories": advisories,
    }
    OUT.write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"Saved {len(advisories)} Kauai advisories")
    return 0


if __name__ == "__main__":
    sys.exit(main())

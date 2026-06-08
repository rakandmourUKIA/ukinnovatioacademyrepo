"""Import courses from a production snapshot into the local API.

Reads .prod-snapshot.json (production /api/courses payload), POSTs each
course to http://localhost:5000/api/courses with the admin token saved
to /tmp/admin-token.txt. Skips the existing seed courses (deletes them
first so the local DB is a clean mirror).

Local-only; not committed to git.
"""
import json
import sys
import urllib.request
import urllib.error

API = "http://localhost:5000"

with open(".admin-token.txt") as f:
    TOKEN = f.read().strip()
assert len(TOKEN) > 50, "admin token missing"

def call(method, path, body=None):
    req = urllib.request.Request(
        f"{API}{path}",
        method=method,
        headers={
            "Authorization": f"Bearer {TOKEN}",
            "Content-Type": "application/json",
        },
        data=json.dumps(body).encode("utf-8") if body is not None else None,
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.status, json.loads(r.read()) if r.status != 204 else None
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode("utf-8", "replace")

# 1) wipe existing local courses
status, existing = call("GET", "/api/courses")
print(f"local DB has {len(existing)} courses before import")
for c in existing:
    s, _ = call("DELETE", f"/api/courses/{c['id']}")
    if s not in (200, 204):
        print(f"  warn: delete {c['slug']} -> {s}")
print(f"  wiped.")

# 2) import from snapshot
with open(".prod-snapshot.json", encoding="utf-8") as f:
    snapshot = json.load(f)

print(f"\nimporting {len(snapshot)} courses from production snapshot...")
ok = 0
fail = []
for c in snapshot:
    payload = {
        "title": c["title"],
        "slug": c["slug"],
        "tagline": c.get("tagline", "") or "",
        "summary": c.get("summary", "") or "",
        "category": c.get("category", "") or "",
        "price": c.get("price", 0),
        "durationHours": c.get("durationHours", 0),
        "isFeatured": c.get("isFeatured", False),
        "showPrice": c.get("showPrice", True),
        "imageUrl": c.get("imageUrl"),
    }
    status, body = call("POST", "/api/courses", payload)
    if status in (200, 201):
        ok += 1
    else:
        fail.append((c["slug"], status, body))
        print(f"  FAIL  /{c['slug']:<45} HTTP {status}  {str(body)[:120]}")

print(f"\nimported {ok}/{len(snapshot)}  ({len(fail)} failed)")
sys.exit(0 if not fail else 1)

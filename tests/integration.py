"""Exercise the running application through the Next.js API proxy."""
import json
import time
import urllib.error
import urllib.request
from datetime import date, timedelta

BASE = "http://localhost:3000/api/follow-ups"


def call(method, path="", body=None):
    data = None if body is None else json.dumps(body).encode()
    request = urllib.request.Request(BASE + path, data=data, method=method,
                                     headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(request, timeout=10) as response:
        raw = response.read()
        return response.status, json.loads(raw) if raw else None


for attempt in range(90):
    try:
        call("GET")
        break
    except (OSError, urllib.error.URLError):
        if attempt == 89:
            raise
        time.sleep(2)

payload = {
    "title": "Integration follow-up",
    "description": "Created by the integration test",
    "category": "INTERVIEW",
    "contact": "Integration test contact",
    "dueDate": (date.today() + timedelta(days=2)).isoformat(),
    "priority": "HIGH",
    "status": "PENDING",
}
status, item = call("POST", body=payload)
assert status == 201
path = "/" + str(item["id"])
try:
    assert call("GET", path)[1]["title"] == payload["title"]
    payload["title"] = "Updated integration follow-up"
    assert call("PUT", path, payload)[1]["title"] == payload["title"]
    assert call("PATCH", path + "/status", {"status": "COMPLETED"})[1]["status"] == "COMPLETED"
    assert any(row["id"] == item["id"] for row in call("GET", "?status=COMPLETED&q=Integration")[1])
finally:
    assert call("DELETE", path)[0] == 204
print("Integration lifecycle passed.")

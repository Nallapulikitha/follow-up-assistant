# Nudge REST API

The backend listens on port 8080 by default. The frontend forwards requests through its same-origin `/api` route.

| Method | Path | Result |
| --- | --- | --- |
| GET | /api/follow-ups | 200, list |
| GET | /api/follow-ups/{id} | 200, follow-up or 404 |
| POST | /api/follow-ups | 201, created follow-up |
| PUT | /api/follow-ups/{id} | 200, updated follow-up |
| PATCH | /api/follow-ups/{id}/status | 200, updated status |
| DELETE | /api/follow-ups/{id} | 204, no body |

## Request body

```json
{
  "title": "Follow up after interview",
  "description": "Ask about next steps",
  "category": "INTERVIEW",
  "contact": "Northstar Labs",
  "dueDate": "2026-12-24",
  "priority": "HIGH",
  "status": "PENDING"
}
```

Title and contact are required, with a maximum of 160 characters each. Description is optional and limited to 2,000 characters. Due date uses YYYY-MM-DD. Category values are JOB_APPLICATION, INTERVIEW, MEETING, PERSONAL and OTHER. Priority values are LOW, MEDIUM and HIGH. Status values are PENDING and COMPLETED.

Responses also include a numeric `id` and an ISO timestamp `createdAt`. A status patch accepts `{"status":"COMPLETED"}`.

## Search and filters

Use optional query parameters `q` (title or contact), `category`, `priority`, `status`, and `sortBy` (dueDate ascending or createdAt descending). Example

```
GET /api/follow-ups?q=Northstar&category=INTERVIEW&status=PENDING&sortBy=dueDate
```

Validation and malformed requests return 400. Missing records return 404. Error bodies include `timestamp`, `status`, `message` and `fields` for field validation errors.

Import `postman/Nudge.postman_collection.json` into Postman. Its collection variable `baseUrl` defaults to `http://localhost:8080/api`.

# MetricsMesh — Analytics Dashboard

A production-grade analytics platform with event ingestion, time-series storage, and interactive dashboards.

## Stack
- **Backend:** Node.js, Express, TypeScript, Mongoose (MongoDB time-series)
- **Frontend:** React 18, TypeScript, Vite, Recharts, Tailwind CSS
- **Auth:** JWT + RBAC (owner / admin / editor / viewer)
- **Caching:** node-cache (60s TTL on aggregation results)
- **Rate Limiting:** 100 req/min ingestion, 30 req/min API queries

## Quick Start

### Development

```bash
# Terminal 1 — Backend
cd server
npm install
npm run dev        # http://localhost:3001

# Terminal 2 — Frontend
cd client
npm install
npm run dev        # http://localhost:3000
```

### Docker

```bash
docker-compose up --build
# Frontend: http://localhost:3000
# Backend:  http://localhost:3001
# MongoDB:  mongodb://localhost:27017
```

## Ingesting Events

```bash
# Single event
curl -X POST http://localhost:3001/api/v1/events \
  -H "X-Api-Key: <your-api-key>" \
  -H "Content-Type: application/json" \
  -d '{"eventType":"page_view","source":"web","properties":{"path":"/home"},"sessionId":"s1"}'

# Batch (up to 100 events)
curl -X POST http://localhost:3001/api/v1/events/batch \
  -H "X-Api-Key: <your-api-key>" \
  -H "Content-Type: application/json" \
  -d '[{"eventType":"click","properties":{"button":"signup"}},{"eventType":"page_view"}]'
```

## API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/v1/auth/register` | — | Register + create org |
| POST | `/api/v1/auth/login` | — | Login |
| GET | `/api/v1/auth/me` | JWT | Current user |
| POST | `/api/v1/events` | API Key | Ingest event |
| POST | `/api/v1/events/batch` | API Key | Ingest batch |
| GET | `/api/v1/analytics/query` | JWT | Run query |
| GET | `/api/v1/analytics/funnel` | JWT | Funnel analysis |
| GET | `/api/v1/analytics/top-events` | JWT | Top events |
| GET | `/api/dashboards` | JWT | List dashboards |
| POST | `/api/dashboards` | JWT (editor+) | Create dashboard |
| PUT | `/api/dashboards/:id` | JWT (editor+) | Update dashboard |
| DELETE | `/api/dashboards/:id` | JWT (admin+) | Delete dashboard |
| GET | `/api/org/members` | JWT (admin+) | List members |
| POST | `/api/org/members` | JWT (admin+) | Invite member |
| GET | `/api/org/api-keys` | JWT (admin+) | List API keys |
| POST | `/api/org/api-keys` | JWT (admin+) | Create API key |

## RBAC
| Action | Viewer | Editor | Admin | Owner |
|--------|--------|--------|-------|-------|
| View dashboards | ✓ | ✓ | ✓ | ✓ |
| Create/edit widgets | ✗ | ✓ | ✓ | ✓ |
| Manage API keys | ✗ | ✗ | ✓ | ✓ |
| Manage members | ✗ | ✗ | ✓ | ✓ |
| Change roles | ✗ | ✗ | ✗ | ✓ |

## Environment Variables

```env
# server/.env
PORT=3001
MONGO_URI=mongodb://localhost:27017/metricsmesh
JWT_SECRET=your-super-secret-key
JWT_EXPIRES_IN=7d
```

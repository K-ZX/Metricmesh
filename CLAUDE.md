# CLAUDE.md — MetricsMesh (Full-Stack Analytics Dashboard)

## Project Overview
Build a production-grade analytics platform that ingests custom events, stores time-series data in MongoDB, and displays interactive dashboards with role-based access. This is the capstone project — it combines everything learned and adds production patterns.

## Tech Stack
- **Backend:** Node.js, Express, TypeScript
- **Frontend:** React 18+, TypeScript, Vite, Recharts
- **Database:** MongoDB (time-series collections) with Mongoose
- **Auth:** JWT + RBAC (role-based access control)
- **Caching:** node-cache (in-memory) for expensive aggregations
- **Rate Limiting:** express-rate-limit
- **Containerization:** Docker + Docker Compose
- **Styling:** Tailwind CSS

## Project Structure
```
metricsmesh/
├── server/
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.ts
│   │   │   ├── cache.ts
│   │   │   └── rateLimiter.ts
│   │   ├── controllers/
│   │   │   ├── eventController.ts
│   │   │   ├── dashboardController.ts
│   │   │   ├── authController.ts
│   │   │   └── orgController.ts
│   │   ├── middleware/
│   │   │   ├── auth.ts
│   │   │   ├── rbac.ts               # Role-based access
│   │   │   ├── rateLimiter.ts
│   │   │   ├── validate.ts
│   │   │   └── errorHandler.ts
│   │   ├── models/
│   │   │   ├── Event.ts              # Time-series collection
│   │   │   ├── User.ts
│   │   │   ├── Organization.ts
│   │   │   ├── Dashboard.ts
│   │   │   └── ApiKey.ts
│   │   ├── routes/
│   │   ├── services/
│   │   │   ├── analyticsService.ts    # Aggregation pipelines
│   │   │   ├── cacheService.ts
│   │   │   └── apiKeyService.ts
│   │   ├── types/
│   │   └── index.ts
│   └── package.json
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dashboard/
│   │   │   │   ├── DashboardGrid.tsx
│   │   │   │   ├── ChartWidget.tsx
│   │   │   │   ├── MetricCard.tsx
│   │   │   │   └── DateRangePicker.tsx
│   │   │   ├── Charts/
│   │   │   │   ├── LineChartWidget.tsx
│   │   │   │   ├── BarChartWidget.tsx
│   │   │   │   ├── PieChartWidget.tsx
│   │   │   │   └── HeatmapWidget.tsx
│   │   │   ├── Admin/
│   │   │   │   ├── UserManagement.tsx
│   │   │   │   ├── ApiKeyManager.tsx
│   │   │   │   └── OrgSettings.tsx
│   │   │   └── Layout/
│   │   │       ├── Sidebar.tsx
│   │   │       └── TopBar.tsx
│   │   ├── hooks/
│   │   │   ├── useAnalytics.ts
│   │   │   ├── useDateRange.ts
│   │   │   └── usePermissions.ts
│   │   ├── services/
│   │   ├── types/
│   │   └── App.tsx
│   └── package.json
├── docker-compose.yml
├── Dockerfile.server
├── Dockerfile.client
└── README.md
```

## Data Models

### Event (Time-Series Collection)
```typescript
// MongoDB time-series collection with metaField and timeField
interface IEvent {
  timestamp: Date;                  // timeField
  metadata: {                       // metaField
    orgId: ObjectId;
    source: string;                 // e.g., "web", "mobile", "api"
    eventType: string;              // e.g., "page_view", "button_click", "purchase"
  };
  properties: Record<string, unknown>;  // Flexible event data
  value?: number;                   // Numeric value (revenue, duration, etc.)
  sessionId?: string;
  userId?: string;                  // End-user ID (not platform user)
}
```

### User + Organization
```typescript
interface IUser {
  _id: ObjectId;
  email: string;
  password: string;
  name: string;
  orgId: ObjectId;
  role: 'owner' | 'admin' | 'editor' | 'viewer';
  createdAt: Date;
}

interface IOrganization {
  _id: ObjectId;
  name: string;
  slug: string;
  plan: 'free' | 'pro' | 'enterprise';
  apiKeys: ApiKey[];
  settings: {
    retentionDays: number;
    maxEventsPerDay: number;
  };
  createdAt: Date;
}
```

### Dashboard
```typescript
interface IDashboard {
  _id: ObjectId;
  name: string;
  orgId: ObjectId;
  createdBy: ObjectId;
  widgets: Widget[];
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface Widget {
  id: string;
  type: 'line_chart' | 'bar_chart' | 'pie_chart' | 'metric_card' | 'heatmap';
  title: string;
  query: {
    eventType: string;
    aggregation: 'count' | 'sum' | 'avg' | 'min' | 'max';
    field?: string;              // Field to aggregate (for sum/avg/min/max)
    groupBy?: string;            // Group by this property
    interval: '1h' | '1d' | '1w' | '1M';
  };
  position: { x: number; y: number; w: number; h: number };
}
```

### ApiKey
```typescript
interface IApiKey {
  _id: ObjectId;
  key: string;                    // Hashed
  prefix: string;                 // First 8 chars for identification
  name: string;
  orgId: ObjectId;
  createdBy: ObjectId;
  permissions: ('ingest' | 'read')[];
  lastUsedAt?: Date;
  expiresAt?: Date;
  createdAt: Date;
}
```

## API Endpoints

### Event Ingestion
- `POST /api/v1/events` — Ingest single event (API key auth)
- `POST /api/v1/events/batch` — Ingest batch of events (max 100)

### Analytics
- `GET /api/v1/analytics/query` — Run an analytics query
- `GET /api/v1/analytics/funnel` — Funnel analysis
- `GET /api/v1/analytics/retention` — Retention cohorts

### Dashboards
- `GET /api/dashboards` — List org dashboards
- `POST /api/dashboards` — Create dashboard (editor+)
- `PUT /api/dashboards/:id` — Update dashboard (editor+)
- `DELETE /api/dashboards/:id` — Delete dashboard (admin+)

### Admin
- `GET /api/org/members` — List members (admin+)
- `POST /api/org/members` — Invite member (admin+)
- `PATCH /api/org/members/:id/role` — Change role (owner only)
- `POST /api/org/api-keys` — Generate API key (admin+)
- `DELETE /api/org/api-keys/:id` — Revoke API key (admin+)

## RBAC Permissions Matrix
| Action              | Viewer | Editor | Admin | Owner |
|---------------------|--------|--------|-------|-------|
| View dashboards     | ✓      | ✓      | ✓     | ✓     |
| Create/edit widgets | ✗      | ✓      | ✓     | ✓     |
| Manage dashboards   | ✗      | ✓      | ✓     | ✓     |
| Manage API keys     | ✗      | ✗      | ✓     | ✓     |
| Manage members      | ✗      | ✗      | ✓     | ✓     |
| Change roles        | ✗      | ✗      | ✗     | ✓     |
| Delete organization | ✗      | ✗      | ✗     | ✓     |

## MongoDB Time-Series Setup
```typescript
// Create time-series collection
db.createCollection("events", {
  timeseries: {
    timeField: "timestamp",
    metaField: "metadata",
    granularity: "minutes"
  },
  expireAfterSeconds: 90 * 24 * 60 * 60  // 90-day retention
});
```

## Key Aggregation Pipelines
1. **Events over time** — Group by interval, count/sum
2. **Top events** — Group by eventType, sort by count
3. **Funnel analysis** — Match sequential events per session
4. **Retention cohorts** — Group users by first-seen week, track return rates
5. **Property breakdown** — Group by a specific property value

## Production Patterns to Implement
- **Rate limiting:** 100 req/min for API key ingestion, 30 req/min for dashboard queries
- **Caching:** Cache aggregation results for 60 seconds, invalidate on new events
- **Input validation:** express-validator on all endpoints
- **Error handling:** Global error middleware with structured error responses
- **Request logging:** Morgan + custom request ID middleware
- **Graceful shutdown:** Handle SIGTERM, close DB connections
- **Health check:** `GET /health` endpoint for Docker/load balancer

## Docker Compose
```yaml
services:
  server:
    build: { context: ., dockerfile: Dockerfile.server }
    ports: ["3001:3001"]
    environment:
      - MONGO_URI=mongodb://mongo:27017/metricsmesh
      - JWT_SECRET=your-secret
    depends_on: [mongo]
  client:
    build: { context: ., dockerfile: Dockerfile.client }
    ports: ["3000:80"]
  mongo:
    image: mongo:7
    ports: ["27017:27017"]
    volumes: ["mongo-data:/data/db"]
volumes:
  mongo-data:
```

## Commands
```bash
# Development
cd server && npm install && npm run dev
cd client && npm install && npm run dev

# Docker
docker-compose up --build
```

## Build Order
1. Docker Compose setup with MongoDB
2. Express server with TypeScript, rate limiting, error handling
3. MongoDB time-series collection and Event model
4. Event ingestion API with API key auth
5. Analytics aggregation service
6. User, Org, Dashboard models with RBAC middleware
7. Dashboard CRUD routes
8. React app with Sidebar layout
9. Dashboard grid with drag-and-drop widget positioning
10. Chart widgets (Line, Bar, Pie, Metric Card)
11. Date range picker and query controls
12. Admin pages (User management, API keys)
13. Caching layer for expensive queries
14. Dockerize everything

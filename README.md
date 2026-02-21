# Hephaestus v2.0 — Product Launch Support Automation

A client-server application for automating support readiness when launching new products. Paste a PRD and Hephaestus analyzes it against your knowledge base, training materials, workforce projections, and chatbot flows to generate actionable deliverables.

## Architecture

```
hephaestus/
├── package.json              # Root workspace config + dev scripts
├── server/                   # Express REST API (Node.js)
│   ├── index.js              # App entry — Express setup, middleware, route mounting
│   ├── config/
│   │   └── index.js          # Environment config (dotenv)
│   ├── models/
│   │   ├── constants.js      # Shared definitions (tiers, teams, categories, etc.)
│   │   └── store.js          # In-memory data store (swap for a real DB later)
│   ├── services/
│   │   └── analysisEngine.js # Core PRD analysis logic (extracted from monolith)
│   ├── routes/
│   │   ├── config.js         # GET /api/config — shared constants for the client
│   │   ├── knowledgeBase.js  # CRUD /api/knowledge-base
│   │   ├── trainingMaterials.js # CRUD /api/training-materials
│   │   ├── sierraFlows.js    # CRUD /api/sierra-flows
│   │   ├── wfmProjections.js # GET/PUT /api/wfm-projections
│   │   └── analyses.js       # POST /api/analyses (run analysis), GET (history)
│   ├── middleware/
│   │   └── errorHandler.js   # Global error handler
│   └── seed/
│       └── seed.js           # Seeds the in-memory store with demo data
│
├── client/                   # React frontend (CRA)
│   ├── public/
│   │   └── index.html        # HTML shell with Tailwind CDN
│   ├── src/
│   │   ├── index.js          # React entry point
│   │   ├── App.js            # Shell: header, nav, tab routing
│   │   ├── config/
│   │   │   └── ConfigContext.js  # React context — fetches /api/config on mount
│   │   ├── services/
│   │   │   └── api.js        # HTTP client — all API calls in one place
│   │   ├── hooks/
│   │   │   └── useApi.js     # useApi() and useMutation() data-fetching hooks
│   │   └── components/
│   │       ├── ui/
│   │       │   └── index.js  # Badge, Card, Button, Collapsible, StatCard, etc.
│   │       └── tabs/
│   │           ├── PRDInputTab.js
│   │           ├── KnowledgeBaseTab.js
│   │           ├── TrainingMaterialsTab.js
│   │           ├── AnalysisResultsTab.js
│   │           ├── ActionItemsTab.js
│   │           └── index.js  # barrel export
│   └── package.json
```

## What Changed From the Monolith

| Before (single JSX file)                  | After (client-server)                           |
|-------------------------------------------|-------------------------------------------------|
| 3,800-line single React component         | Modular files, ~200 lines each                  |
| Mock data hard-coded in the component     | Seed data loaded into an in-memory store on boot |
| Analysis engine runs in the browser       | Analysis engine runs on the server via REST API  |
| All state in React `useState`             | Server is the source of truth; client fetches    |
| Constants duplicated / hard-coded         | Shared constants served from `/api/config`       |
| No API layer                              | Full REST API with CRUD on all resources         |

## API Endpoints

| Method | Endpoint                  | Description                        |
|--------|---------------------------|------------------------------------|
| GET    | `/api/health`             | Health check                       |
| GET    | `/api/config`             | Shared constants (tiers, teams…)   |
| GET    | `/api/knowledge-base`     | List KB articles (filterable)      |
| POST   | `/api/knowledge-base`     | Create article                     |
| PUT    | `/api/knowledge-base/:id` | Update article                     |
| DELETE | `/api/knowledge-base/:id` | Delete article                     |
| GET    | `/api/training-materials` | List training materials             |
| POST   | `/api/training-materials` | Create material                    |
| PUT    | `/api/training-materials/:id` | Update material                |
| DELETE | `/api/training-materials/:id` | Delete material                |
| GET    | `/api/sierra-flows`       | List Sierra chatbot flows          |
| POST   | `/api/sierra-flows`       | Create flow                        |
| PUT    | `/api/sierra-flows/:id`   | Update flow                        |
| DELETE | `/api/sierra-flows/:id`   | Delete flow                        |
| GET    | `/api/wfm-projections`    | Get WFM projection data            |
| PUT    | `/api/wfm-projections`    | Update WFM projections             |
| POST   | `/api/analyses`           | **Run PRD analysis** (core feature)|
| GET    | `/api/analyses`           | List past analyses                 |
| GET    | `/api/analyses/:id`       | Get full analysis by ID            |
| DELETE | `/api/analyses/:id`       | Delete analysis                    |

### Query parameters (GET list endpoints)

- `search` — full-text search on title/category
- `category`, `tier`, `team`, `type` — exact-match filters
- `active` — boolean filter for Sierra flows

## Getting Started

### Prerequisites
- Node.js 18+
- npm 9+

### Clone & Install

```bash
git clone https://github.com/YOUR_USERNAME/hephaestus.git
cd hephaestus
npm run install:all
```

### Configure Environment

```bash
cp server/.env.example server/.env
# Edit server/.env if you need to change ports
```

### Development

```bash
# Start both server (port 3001) and client (port 3000) concurrently
npm run dev
```

Or run them separately:

```bash
# Terminal 1 — API server
cd server && npm run dev

# Terminal 2 — React client
cd client && npm start
```

The client's `proxy` setting in `package.json` forwards `/api/*` requests to `localhost:3001` during development.

### Production

```bash
# Build the client
npm run build

# Start the server (it can also serve the built client)
npm start
```

## Push to GitHub

```bash
# From the project root
git init
git add .
git commit -m "Initial commit: Hephaestus v2.0 client-server architecture"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/hephaestus.git
git push -u origin main
```

## Extending the Project

### Swap the in-memory store for a real database

The store (`server/models/store.js`) exposes a simple interface: `getAll`, `getById`, `create`, `update`, `delete`, `query`. Replace this module with one backed by MongoDB, PostgreSQL, or any other database — the routes won't need to change.

### Add authentication

Add an auth middleware in `server/middleware/` (e.g., JWT verification) and mount it before the route handlers in `index.js`.

### Add more tabs / features

1. Create a new route file in `server/routes/`
2. Mount it in `server/index.js`
3. Add the API function to `client/src/services/api.js`
4. Create a new tab component in `client/src/components/tabs/`
5. Register it in `App.js`'s TABS array

## Design Decisions

- **In-memory store**: Keeps the project zero-dependency for databases during development. Data resets on server restart — use the seed script to repopulate.
- **Config endpoint**: Constants like tier definitions and team types are served from the API so the client doesn't hard-code them and stays in sync with the server.
- **Analysis engine on server**: Keeps the expensive logic server-side so the client stays lightweight and the analysis can be extended with real integrations (Salesforce, Genesys, Sierra APIs) without exposing credentials to the browser.

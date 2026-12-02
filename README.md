# GUVI Project 04 · E-Commerce Application

A beginner-friendly MERN store with one React interface and two selectable data modes. Demo mode runs entirely in the browser; full-stack mode uses the existing Express REST API, JWT authentication, and MongoDB models.

## Features and technology

- Register, log in, and log out; protected catalog, cart, and order screens
- Product listing and create, edit, and delete operations
- User-specific carts, quantity changes, order placement, order history, and cancellation
- Responsive React 19 interface using React Router, Vite, and Tailwind CSS
- Node.js, Express, Mongoose, MongoDB, Axios, bcryptjs, and JWT in full-stack mode

## Choose an execution mode

Set `VITE_APP_MODE` when building the frontend:

| Mode | Data and authentication | API traffic |
| --- | --- | --- |
| `demo` | Browser `localStorage`; users, products, per-user carts, and orders persist in the current browser profile | None. `VITE_API_URL` is ignored. |
| `fullstack` | Existing Express API and MongoDB; passwords are hashed on the backend and API requests use JWT | Axios calls `VITE_API_URL` (defaults to `http://localhost:8000` locally). |

Any value other than exactly `demo` selects `fullstack`, avoiding an implicit fallback to demo when an API is down. Demo mode is labeled in the navigation and login/register pages warn users to use invented credentials. Demo authentication is only a browser demonstration and provides no production security. It stores a salted password verifier, never the password itself. Do not enter a real password or personal data.

Browser storage is local to one browser profile and can be read or changed by that browser's user. It does not synchronize between browsers/devices, provide server-side authorization, or satisfy a requirement for persistent MongoDB-backed records. Clearing site data removes demo records. Full-stack mode remains the mode for evaluating MongoDB and REST API requirements.

## Local setup

Requirements: Node.js 18+ and npm. Use two terminals.

### Full-stack mode

1. Configure and start the backend:

   ```bash
   cd backend
   npm install
   cp .env.example .env
   # Edit MONGOURL and JWT_Secret_Key with your local values.
   npm run dev
   ```

2. Configure and start the frontend:

   ```bash
   cd frontend
   npm install
   cp .env.example .env.local
   # Set VITE_APP_MODE=fullstack and VITE_API_URL=http://localhost:8000
   npm run dev
   ```

The backend expects `MONGOURL` to point to a running local MongoDB or an Atlas cluster accessible from the deployment. `JWT_Secret_Key` must be a private, strong server-side value. The API listens on port 8000 by default; Vite serves the frontend on port 5173.

### Browser-only demo mode

```bash
cd frontend
npm install
cp .env.example .env.local
# Set VITE_APP_MODE=demo
npm run dev
```

No backend or MongoDB service is needed. The initial product catalog is written only when the demo product key is absent; resetting it to an empty list does not add samples again. Register with fictional details, log in, and exercise the same catalog/cart/order UI. A per-user cart and order history are retained separately.

To create a production frontend build, run `npm run build` from `frontend`.

## Environment variables

Frontend variables belong in `frontend/.env.local` for local work and in the frontend Vercel project's Environment Variables settings. `VITE_*` values are embedded in public browser code, so never put secrets in them.

| Variable | Required for | Example |
| --- | --- | --- |
| `VITE_APP_MODE` | Frontend | `demo` or `fullstack` |
| `VITE_API_URL` | Full-stack frontend | `http://localhost:8000` or the deployed backend URL |
| `MONGOURL` | Backend | Local MongoDB URI or private MongoDB Atlas URI |
| `JWT_Secret_Key` | Backend | Private random secret; never expose to the frontend |
| `PORT` | Local backend (optional) | `8000` |
| `FRONTEND_URL` | Backend CORS (optional) | `https://guvi-project-4-frontend.vercel.app` |

See [frontend/.env.example](frontend/.env.example) and [backend/.env.example](backend/.env.example). Actual `.env` files are ignored by Git.

## Vercel deployment

The frontend and backend can be separate Vercel projects from this repository. Select `frontend` and `backend` as their respective Root Directories.

### Frontend project

- Root Directory: `frontend`
- Build command: `npm run build`
- Output directory: `dist`
- Environment variables: `VITE_APP_MODE=demo` for a standalone browser demo. For full-stack deployment use `VITE_APP_MODE=fullstack` and `VITE_API_URL=https://guvi-project-4-backend.vercel.app`.
- `frontend/vercel.json` rewrites page routes to the SPA entry point so refreshes on routes such as `/orders` serve React.

### Backend project

- Root Directory: `backend`
- Environment variables: `MONGOURL=<reachable Atlas URI>`, `JWT_Secret_Key=<private random secret>`, `FRONTEND_URL=https://guvi-project-4-frontend.vercel.app`.
- `backend/vercel.json` maps requests to the Express app. Keep the existing Express CORS allowlist and add the exact frontend origin to `FRONTEND_URL` when the deployment hostname changes.
- Do not set `VITE_*` secrets or place a MongoDB URI/JWT secret in frontend variables.

The current frontend URL is [guvi-project-4-frontend.vercel.app](https://guvi-project-4-frontend.vercel.app) and the backend URL is [guvi-project-4-backend.vercel.app](https://guvi-project-4-backend.vercel.app). In demo mode the frontend intentionally sends no requests to the backend. Full-stack mode requires the backend and MongoDB to be configured and reachable; it does not silently switch modes on a server error.

## API routes

Full-stack protected routes require `Authorization: Bearer <token>`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/register`, `/login` | Create an account and receive a JWT |
| GET, POST | `/products` | List/create products |
| GET, PUT, DELETE | `/products/:id` | Read/update/delete a product |
| GET, POST | `/cart` | Read cart/add a product (`productId`, optional `quantity`) |
| PUT, DELETE | `/cart/:productId` | Set quantity/remove product |
| POST, GET | `/orders` | Create an order/list the current user's orders |
| GET | `/orders/:id` | Read an order owned by the current user |
| PUT | `/orders/:id/cancel` | Cancel an order owned by the current user |

## GUVI requirement mapping

| Requirement | Demo mode | Full-stack mode |
| --- | --- | --- |
| Registration/login/logout and protected UI | Supported locally; demo-only verifier/session | Supported through Express, bcrypt, JWT |
| Product CRUD, cart quantities, and orders | Supported in localStorage | Supported through REST API and MongoDB |
| Per-user carts and order history | Separate browser keys by demo user ID | Owned by authenticated user in database |
| MongoDB and REST integration | Not provided; demo mode does not meet this persistence/integration requirement | Preserved and used by the full-stack API |
| Deployment | Frontend can run alone on Vercel | Requires both Vercel projects and reachable MongoDB |

## Limitations

Demo accounts and data are editable by the browser user and are not secure or shared. Password verifiers are browser-side demo data, not a production authentication design. Use full-stack mode for real authentication, server authorization, or MongoDB/REST evaluation. Vercel frontend SPA fallback is configured; Vercel deployment itself and live Atlas connectivity must be verified in the respective Vercel projects.

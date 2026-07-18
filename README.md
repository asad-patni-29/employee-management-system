# Employee Management System

A full-stack Employee Management System built with React + TypeScript (Client) and Node.js + TypeScript (Backend). This repository contains two folders: `Client` (frontend) and `Backend` (REST API).

## Contents

- `Backend/` — Express + TypeScript API, MongoDB, Cloudinary integration, authentication, RBAC, and employee management features.
- `Client/` — React + TypeScript app bootstrapped with Vite.

## Quickstart

Prerequisites:

- Node.js 18+
- npm or yarn
- MongoDB (local or Atlas)
- Cloudinary account (for profile images)

1. Clone the repo

```bash
git clone <repository-url>
cd "Employee Management System"
```

2. Start Backend

```bash
cd Backend
cp .env.example .env   # create .env and update values
npm install
npm run dev            # development with ts-node / nodemon
# or for production
npm run build
npm start
```

3. Start Client

```bash
cd Client
npm install
npm run dev
```

4. Seed sample data (optional)

```bash
cd Backend
npm run seed:superadmin
npm run seed:employees
```

## Repository Structure

- `Backend/` — source in `src/`, controllers, routes, middleware, models, utils, and `API_DOCUMENTATION.md`.
- `Client/` — Vite React app under `src/`, components, features, and API clients.

## Environment Variables

See `Backend/README.md` for backend-specific env vars. Example variables required:

- `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLOUDINARY_*`, `CORS_ORIGIN`, `PORT`.

## API Documentation

The full backend API documentation is in `Backend/API_DOCUMENTATION.md` — import the Postman collection or use the examples there to test endpoints.

## Tests

Run backend tests (if present):

```bash
cd Backend
npm test
```

Run client tests (if present):

```bash
cd Client
npm test
```

## Deployment Notes

- Ensure `NODE_ENV=production` and secure environment variables in your hosting platform.
- Build the client (`npm run build`) and serve it from a static host or integrate with the backend to serve static files.
- Use HTTPS in production and set `CLOUDINARY` and `JWT` secrets accordingly.

## Contributing

1. Fork the repo
2. Create a feature branch
3. Add tests and documentation for your changes
4. Open a pull request

## License

Specify your license here (e.g., MIT).

---

If you want, I can: generate a GitHub Actions workflow, create `.env.example` files, or produce an OpenAPI spec for the backend. Which should I do next?

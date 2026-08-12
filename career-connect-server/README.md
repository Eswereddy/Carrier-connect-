# Career Connect — Server

Full backend for the Career Connect job portal: authentication, job postings,
applications, recruiter & admin dashboards, real-time notifications (Socket.IO),
and a live external job feed pulled from a real public jobs API.

## Features added in this build

- Complete REST API matching every endpoint the client already expects (see
  the comments in `client/src/redux/slices/*.js`).
- MongoDB models: `User`, `Job`, `Application`, `Notification`.
- JWT auth with role-based access (jobseeker / recruiter / admin).
- File uploads (resume PDF/DOC, profile picture) via Multer, served from `/uploads`.
- **Real-time notifications** over Socket.IO — a recruiter is notified the instant
  someone applies; a jobseeker is notified the instant their application status
  changes. No page refresh needed.
- **Live external dataset** — `GET /api/external-jobs` pulls real, currently-open
  remote job listings from the free Remotive API (no key required) and merges
  them alongside your own internal postings, refreshed every 5 minutes.
- A realistic seed script with 40 varied internal job postings across 12
  companies, plus demo accounts for every role.

## Setup

```bash
cd career-connect-server
npm install
cp .env.example .env
# edit .env: set MONGO_URI to your local MongoDB or a free MongoDB Atlas cluster,
# and set JWT_SECRET to any long random string.

npm run seed     # populates the database with demo users + 40 jobs
npm run dev       # starts the API on http://localhost:5000
```

### Demo accounts (created by `npm run seed`)

| Role      | Email                          | Password       |
|-----------|---------------------------------|----------------|
| Admin     | admin@careerconnect.dev         | admin123       |
| Recruiter | recruiter1@careerconnect.dev    | recruiter123   |
| Recruiter | recruiter2@careerconnect.dev    | recruiter123   |
| Jobseeker | jobseeker1@careerconnect.dev    | jobseeker123   |
| Jobseeker | jobseeker2@careerconnect.dev    | jobseeker123   |

## Environment variables (`.env`)

See `.env.example`. At minimum you need `MONGO_URI` (a running MongoDB instance —
local or a free Atlas cluster) and `JWT_SECRET`.

## API overview

- `POST /api/auth/register`, `/login`, `GET /me`
- `PUT /api/profile/update-profile`, `POST /upload-resume`, `POST /upload-avatar`
- `GET /api/jobs` (search/filter/paginate), `GET /:id`, `POST /` (recruiter),
  `PUT /:id`, `DELETE /:id`, `POST /:id/save`, `POST /:id/apply`,
  `GET /:jobId/applicants`
- `GET /api/applications/me`, `PUT /:id/status`
- `GET /api/recruiter/stats`, `GET /jobs`
- `GET /api/admin/stats`, `GET /users`, `PUT /users/:id/block`, `DELETE /users/:id`,
  `GET /jobs`, `DELETE /jobs/:id`
- `GET /api/external-jobs` — live real-time job feed (public, no auth)
- `GET /api/notifications`, `PUT /read-all`
- Socket.IO event: `notification` — pushed to a connected user in real time.

## Running alongside the client

The client's `.env` should point `VITE_API_URL` at `http://localhost:5000/api`
and `VITE_SOCKET_URL` at `http://localhost:5000`. Start this server first, then
run the client with `npm run dev`.

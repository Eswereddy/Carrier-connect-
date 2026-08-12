# Career Connect — Full Stack Job Portal

This is your original `career-connect-client` React app, now paired with a
complete backend and several new features so the whole thing actually runs
end-to-end.

## What was here before

- A React/Vite client with routing, Redux Toolkit slices, and Tailwind styling
  already built out. Most pages (Jobs listing, Job Details, dashboards,
  post-job form, applicant management, admin panels) were already fully wired
  to specific API endpoints via the Redux slices — that contract was kept
  exactly as-is.
- Two placeholder pages (`Login.jsx`, `Register.jsx`) and one near-empty page
  (`SavedJobs.jsx`).
- A middleware bundle (`errorHandler.js`, `asyncHandler.js`) meant for a
  server project that wasn't included in the upload.

## What's new in this build

**Backend (`career-connect-server/`) — built from scratch:**
- Every API endpoint the client's Redux slices already expected: auth,
  profile, jobs (search/filter/CRUD/save/apply), applications, recruiter
  stats, and admin moderation.
- MongoDB models with Mongoose, JWT auth, role-based access control.
- Resume & profile picture uploads.
- **Real-time notifications** over Socket.IO — recruiters are notified the
  instant someone applies to their job; jobseekers are notified the instant
  their application status changes. Shows up live in the bell icon in the
  navbar, no refresh needed.
- **A live, real-time external job feed** (`GET /api/external-jobs`) pulling
  actual, currently-open remote listings from a free public jobs API,
  refreshed every 5 minutes — shown on the homepage under "Live Openings
  Right Now."
- A realistic seed dataset: 40 internal job postings across 12 companies and
  16 role templates, plus demo accounts for every role.

**Client — filled in, nothing structural changed:**
- `Login.jsx` and `Register.jsx` — real forms wired to the existing
  `authSlice`.
- `SavedJobs.jsx` — renders the logged-in user's saved jobs using the
  existing `JobCard` component.
- A notification bell in the navbar with live Socket.IO updates.
- A "Live Openings Right Now" section on the homepage powered by the new
  external-jobs endpoint.
- Every other page was already built and untouched — it now simply has a
  real backend to talk to.

## Running it locally

```bash
# 1. Backend
cd career-connect-server
npm install
cp .env.example .env        # fill in MONGO_URI and JWT_SECRET
npm run seed                 # demo users + 40 sample jobs
npm run dev                  # http://localhost:5000

# 2. Client (separate terminal)
cd career-connect-client
npm install
cp .env.example .env         # defaults already point at localhost:5000
npm run dev                  # http://localhost:5173
```

Demo logins are printed by the seed script and also listed in
`career-connect-server/README.md`.

## Notes on scope

Making this "fully functional" required writing the backend, since none was
included in the upload — there was no working code there to leave
untouched. Every existing, working client file was left exactly as it was;
only the placeholder/empty pages were filled in, and new files were added
for the real-time and live-data features.

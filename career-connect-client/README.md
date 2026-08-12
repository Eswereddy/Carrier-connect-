# Career Connect — Client (React + Vite)

## Stack
- React 18 + Vite
- React Router v6 (`react-router-dom`)
- Redux Toolkit + React Redux
- Axios
- Tailwind CSS

## Setup

```bash
cd career-connect-client
npm install
cp .env.example .env   # then set VITE_API_URL if your API isn't on localhost:5000
npm run dev
```

The dev server runs on `http://localhost:5173` by default. Make sure the
Career Connect API (`career-connect-server`) is running and `VITE_API_URL`
points at it (default: `http://localhost:5000/api`).

## Folder structure

```
src/
  components/
    layout/       Navbar, Footer
    common/        ProtectedRoute and other shared components
  layouts/
    MainLayout.jsx  Navbar + <Outlet /> + Footer wrapper
  pages/
    public/         Home, Login, Register, Jobs, JobDetails, Unauthorized, NotFound
    jobseeker/      Dashboard, Profile, MyApplications, SavedJobs
    recruiter/      Dashboard, PostJob, ManageJobs, Applicants
    admin/          Dashboard, ManageUsers, ManageJobs
  redux/
    store.js
    slices/authSlice.js
  utils/
    axios.js        Pre-configured Axios instance (attaches JWT, handles 401)
  App.jsx            Route definitions
  main.jsx            Entry point (Provider + BrowserRouter)
```

## Auth flow

- `authSlice` exposes `registerUser`, `loginUser`, `loadUser`, and `logoutUser`
  thunks. The JWT is stored in `localStorage` under `token`; the logged-in
  user object lives in Redux state (`state.auth.user`).
- On app start, `App.jsx` dispatches `loadUser()` if a token is present,
  hitting `GET /api/auth/me` to hydrate the session. While that resolves,
  `state.auth.status` is `"checking"`.
- `ProtectedRoute` (in `components/common/`) reads `state.auth` and:
  - shows a spinner while `status === "checking"`
  - redirects to `/login` if not authenticated
  - redirects to `/unauthorized` if the user's role isn't in `allowedRoles`
  - otherwise renders the nested routes via `<Outlet />`

## Roles

Matches the backend `User` model exactly: `jobseeker`, `recruiter`, `admin`.
The Navbar renders different links depending on `user.role`.

## Routes

| Path | Access |
|---|---|
| `/`, `/login`, `/register`, `/jobs`, `/jobs/:id` | Public |
| `/dashboard`, `/profile`, `/my-applications`, `/saved` | jobseeker |
| `/dashboard/recruiter`, `/post-job`, `/manage-jobs`, `/applicants/:jobId` | recruiter |
| `/admin/dashboard`, `/admin/users`, `/admin/jobs` | admin |

Page components are currently placeholders — wire up real forms/data
fetching against the API in the next steps.

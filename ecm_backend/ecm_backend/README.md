# GreenPulse Backend — Enterprise Energy & Carbon Footprint Management System

Django REST Framework backend with JWT authentication and role-based
access control (admin / user), built to pair with your existing React +
Vite + TypeScript frontend.

Tested end-to-end on Django 6.0, DRF 3.15, Python 3.12.

---

## 1. Setup

```bash
cd ecm_backend
python -m venv venv

# Windows
venv\Scripts\activate
# Mac/Linux
source venv/bin/activate

pip install -r requirements.txt

python manage.py migrate
python manage.py seed_demo_data   # creates admin/admin123 and user/user123 + sample data

python manage.py runserver
```

Server runs at `http://localhost:8000`. CORS is already configured to
allow your Vite dev server at `http://localhost:5173`.

To create your own admin account instead of the seeded one:
```bash
python manage.py createsuperuser
```
(then set `role` to `admin` for that user via `/admin/` or the shell,
since `createsuperuser` doesn't ask for it).

---

## 2. Project structure

```
ecm_backend/
├── ecm_backend/        # settings, root urls
├── accounts/           # custom User model (role field), JWT login, register, profile
├── facilities/         # Facility model + CRUD API
├── energy/             # EmissionFactor + EnergyRecord models, CRUD + dashboard API
├── core/                # shared permissions, pagination, exception handling,
│                         audit logging (signals), request logging middleware
└── requirements.txt
```

**Design choices worth knowing:**
- **Role-based permissions**, not Django's built-in group/permission system —
  simpler for a two-role system (`admin` / `user`) and matches your frontend's
  login split exactly. See `core/permissions.py`.
- **Carbon emissions are calculated, not stored** — `EnergyRecord.carbon_emission_kg`
  multiplies `consumption_value` by the current `EmissionFactor` for that energy
  type at request time. This means updating a factor instantly recalculates all
  historical reporting instead of leaving stale numbers.
- **Audit logging** — every create/update/delete on `Facility` and `EnergyRecord`
  is automatically written to `AuditLog` via Django signals (`core/signals.py`),
  satisfying the "logging, auditing" backend requirement without manual calls
  scattered through the views.

---

## 3. Authentication

All endpoints except `/api/auth/login/` and `/api/auth/refresh/` require a
JWT access token in the `Authorization` header.

### Login
```
POST /api/auth/login/
Body: { "username": "admin", "password": "admin123" }

Response:
{
  "access": "...",
  "refresh": "...",
  "user": { "id": 1, "username": "admin", "role": "admin", ... }
}
```
The `role` field on `user` is exactly what your `AdminLogin.tsx` /
`UserLogin.tsx` split needs — after login, check `response.user.role` and
reject the login client-side (or just route) if it doesn't match the page
the person is on.

### Using the token
```
Authorization: Bearer <access_token>
```
Access tokens expire after 1 hour; use the refresh token against
`POST /api/auth/refresh/` to get a new one.

### Other auth endpoints
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register/` | admin only | create new admin/user accounts |
| GET/PATCH | `/api/auth/profile/` | any authenticated user | view/edit own profile |
| POST | `/api/auth/change-password/` | any authenticated user | change own password |
| GET | `/api/auth/users/` | admin only | list all accounts |

---

## 4. Core API

All list endpoints are paginated (`?page=2&page_size=25`), filterable, and
searchable.

### Facilities
| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/facilities/` | any authenticated user |
| POST | `/api/facilities/` | admin only |
| GET | `/api/facilities/{id}/` | any authenticated user |
| PUT/PATCH | `/api/facilities/{id}/` | admin only |
| DELETE | `/api/facilities/{id}/` | admin only |

Filters: `?facility_type=factory&is_active=true&city=Chennai`
Search: `?search=warehouse`
Order: `?ordering=-created_at`

### Energy records
| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/energy-records/` | any authenticated user |
| POST | `/api/energy-records/` | admin only |
| PUT/PATCH/DELETE | `/api/energy-records/{id}/` | admin only |

Filters: `?facility=1&energy_type=electricity&date_from=2026-01-01&date_to=2026-06-30&min_consumption=100`
Each record includes a computed `carbon_emission_kg` field.

### Emission factors (reference table)
| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/emission-factors/` | any authenticated user |
| POST/PUT/DELETE | `/api/emission-factors/{id}/` | admin only |

### Dashboard
```
GET /api/dashboard/summary/     (any authenticated user)
```
Returns totals, per-energy-type emissions, top 5 facilities by emissions,
and a month-by-month emissions trend — ready to drop straight into charts.

---

## 5. Django admin

Visit `http://localhost:8000/admin/` and log in with the seeded `admin`
account to manage all data through Django's built-in admin UI (useful for
quickly editing emission factors or fixing bad data during a demo).

---

## 6. Connecting your React frontend

In your `AuthContext.tsx`, point `login()` at
`http://localhost:8000/api/auth/login/`, store the returned `access` /
`refresh` tokens, and attach `Authorization: Bearer <access>` to every
subsequent fetch. The `user.role` in the login response is exactly what
your `AdminLogin.tsx` / `UserLogin.tsx` pages need to confirm the person
logged into the right portal.

---

## 7. What's deliberately left for you to extend

- Token blacklisting on logout (`rest_framework_simplejwt.token_blacklist`
  app is easy to add if you want hard logout instead of just discarding
  the token client-side).
- Email verification / password reset flows.
- Swagger/OpenAPI docs (add `drf-spectacular` if your project brief
  requires generated API docs beyond this README).
- Postgres config is stubbed in `settings.py` — uncomment and fill in
  env vars when you move off SQLite for deployment.

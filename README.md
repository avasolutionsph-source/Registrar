# Ava Solutions PH — Registrar System

A frontend-only **School Registrar System** for a Preschool → Senior High School institution in the Philippines. Built as a production-style SaaS admin demo, ready for backend integration.

## Tech Stack

- **React 18** + **Vite 5**
- **Tailwind CSS 3** — minimalist white/neutral design system (Inter typography)
- **React Router 6** for routing
- **Context API** for auth/app state
- Custom SVG charts — no charting library
- Custom SVG icon set

## Getting Started

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # production build → dist/
npm run preview      # preview production build
```

## Demo Access

Single role system — **Registrar**. Any password is accepted (frontend-only demo).

- Email: `registrar@avasolutions.ph`
- Role: Senior Registrar (Elena Mendoza)
- Access: All 10 modules

## Modules

- **Dashboard** — KPIs, enrollment trend, gender donut, students-per-grade bars, pending approvals, quick actions, recent activity, document queue.
- **Students** — Filterable table or grid view, profile pages with 5 tabs (Basic / Guardian / Academic / Documents / History).
- **Enrollment** — New application (5-step wizard), applications queue, review drawer with approve/reject/enroll flow.
- **Sections** — Grouped by department, capacity bars, section detail with class list.
- **Grades** — Quarterly grade sheet, Form 138 / Report Card preview modal.
- **Attendance** — Daily view with Present/Absent/Late/Excused, parent notification indicators.
- **Document Requests** — Good Moral, Form 137, Form 138, Certificate of Enrollment, Transcript. Status pipeline, QR code, printable receipt.
- **School Years** — Active SY hero, archive management.
- **Reports** — Report tiles + interactive charts + enrollment pipeline funnel.
- **Settings** — Profile, institution, notifications, access matrix, appearance.

## Project Structure

```
src/
├── components/
│   ├── ui/           # Button, Input, Select, Badge, Modal, Drawer, Tabs, Table, Pagination, Skeleton, EmptyState, Breadcrumbs, Avatar, Icon, StatusBadge
│   ├── layout/       # Sidebar, Topbar
│   └── charts/       # BarChart, LineChart, DonutChart, HorizontalBar, Sparkline
├── contexts/         # AuthContext, AppContext
├── data/             # constants.js (enums), mock.js (seeded deterministic data)
├── layouts/          # DashboardLayout
├── pages/            # One file per route
├── utils/            # formatters (date/currency/initials), cn helper
├── App.jsx           # Router
└── main.jsx          # Entry
```

## Backend Integration Notes

Everything is wired so that swapping mock data for an API is straightforward:

1. **Data layer** — All reads from `src/data/mock.js`. Replace each export (`students`, `enrollmentApplications`, `sections`, …) with an async fetcher.
2. **Auth** — `src/contexts/AuthContext.jsx` has a single `login()` function. Replace with a real `POST /auth/login` flow.
3. **School year scope** — `src/contexts/AppContext.jsx` holds the active SY. Every API call should take this as a query param.
4. **Enums** — `ENROLLMENT_STATUSES`, `DOCUMENT_STATUSES`, `STUDENT_STATUSES`, `GRADE_LEVELS` in `data/constants.js` — single source of truth.

## Design System

- **Surfaces**: Pure white (#FFFFFF) and neutral grays (#FAFAFA → #F5F5F5)
- **Primary**: Near-black (#0A0A0A) — used for primary buttons, accent charts, headlines
- **Typography**: Inter (300–700) + JetBrains Mono for numeric/ID display
- **Borders**: Subtle 1px #F0F0F0 / #E5E5E5
- **Semantic**: sage-500 for success, brick for danger, amber for warn, sky for info — used sparingly as dots and tints

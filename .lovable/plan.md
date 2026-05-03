# Banking Management System — Frontend Only (React + Vite + JSX)

A frontend-only banking app UI with two roles (Admin, Customer). No backend, no database — all data is mocked in-memory (with `localStorage` persistence so refreshes don't wipe state). Files use `.jsx` instead of `.tsx`.

Note: the existing scaffold is TypeScript. I'll add a JSX-friendly setup and write all new app code as `.jsx`/`.js`. Existing shadcn `.tsx` UI primitives stay as-is (they're just imported components and work fine from JSX).

## Tech

- React 18 + Vite
- Tailwind CSS + shadcn/ui (already in project)
- React Router
- Chart.js (`react-chartjs-2`) for graphs
- jsPDF + jspdf-autotable for statement download
- react-hook-form + zod for form validation
- sonner for toast alerts
- bcryptjs (browser build) for hashing mock passwords stored in localStorage — purely educational, since there's no real backend

## Mock "Backend"

A `src/services/` layer simulates a backend:

- `authService.js` — register, login, logout, current session (localStorage)
- `accountsService.js` — CRUD on accounts
- `transactionsService.js` — deposit, withdraw, list, filter
- `transferService.js` — atomic transfer (validates recipient + balance, debits/credits in one synchronous block)
- `adminService.js` — list users, block/unblock, delete

Seed data on first load: 1 admin (`admin@bank.local` / `admin123`) and 2 demo customers with accounts and sample transactions.

## Roles & Auth (mock)

- Register / Login pages with form validation
- Passwords hashed with bcryptjs before storing in localStorage
- "Session" = current user id in localStorage; `AuthContext` exposes user + role
- Role-based routing via `<ProtectedRoute>` and `<RoleGate>`:
  - `/admin/*` → admin only
  - `/dashboard/*` → customer only
- New customers prompted post-signup to choose **Savings** or **Current** for their first account

## Customer Dashboard

- **Overview**: account cards (type, account number, balance), recent 5 transactions
- **Charts (Chart.js)**:
  - Balance trend (line, last 30 days)
  - Deposits vs Withdrawals (bar, last 6 months)
- **Deposit / Withdraw**: dialogs with amount validation (>0, withdraw checks balance)
- **Transfer**: choose source account, enter recipient account number + amount; validates recipient exists and balance sufficient; updates both accounts atomically in the mock service
- **Transactions page**: paginated table with filters (date range, type: deposit / withdraw / transfer-in / transfer-out)
- **Statement**: download filtered transactions as PDF (jsPDF + autotable)
- **Open additional account** of the other type

## Admin Panel

- **Users**: paginated table with role, status, created date; actions Block / Unblock / Delete
- **Accounts**: paginated table of all accounts (owner, type, balance)
- **Transactions**: paginated table across all accounts with filters
- **Dashboard charts**: totals (deposits, withdrawals, customers, balance held) + bar chart of daily volume
- Blocked users cannot log in or transact

## UI / UX

- Sidebar (Dashboard, Accounts, Transactions, Transfer, Statement, Logout) + top bar with user name
- shadcn/ui: Card, Table, Dialog, Form, Tabs, Pagination, Badge
- Toasts via sonner for success/error
- Responsive (sidebar collapses to drawer on mobile)
- Clean professional palette defined in `index.css` design tokens

## Folder Structure

```text
src/
  main.jsx
  App.jsx
  index.css
  pages/
    Index.jsx              redirect by role
    Auth.jsx               login + signup tabs
    Onboarding.jsx         choose first account type
    customer/
      Dashboard.jsx
      Accounts.jsx
      Transactions.jsx
      Transfer.jsx
      Statement.jsx
    admin/
      Dashboard.jsx
      Users.jsx
      Accounts.jsx
      Transactions.jsx
    NotFound.jsx
  components/
    layout/        Sidebar, TopBar, ProtectedRoute, RoleGate
    banking/       AccountCard, TransactionTable, TransferForm,
                   DepositDialog, WithdrawDialog, BalanceChart,
                   VolumeChart, StatementPDFButton
    ui/            (existing shadcn primitives, untouched)
  context/         AuthContext.jsx
  hooks/           useAuth.js, useAccounts.js, useTransactions.js
  services/        authService.js, accountsService.js,
                   transactionsService.js, transferService.js,
                   adminService.js, seed.js, storage.js
  lib/             validators.js (zod schemas), pdf.js, format.js
```

## Demo Credentials (seeded)

- Admin: `admin@bank.local` / `admin123`
- Customer: `alice@demo.com` / `alice123`
- Customer: `bob@demo.com` / `bob123`

## Out of Scope

- No real backend, database, or network calls
- No real money, no external APIs, no AI

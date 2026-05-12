<div align="center">

# ⚡ SmartQueue
### Smart Queue Management & Prediction System

</div>


## 🌐 Overview

**SmartQueue** is an enterprise-grade, real-time digital queue management platform that helps organizations across multiple industries eliminate physical waiting lines, reduce crowd congestion, and deliver a superior customer experience.

Users can generate queue tokens online, monitor their live position, receive automatic ETA updates, and arrive at the service counter only when it's their turn — all without standing in a physical line.

Organizations benefit from intelligent queue distribution across multiple counters, priority queue handling (Emergency → VIP → Normal), live staff control panels, and a comprehensive analytics dashboard for data-driven decision making.

---

## 🚀 Tech Stack

| Layer | Technology | Version |
|---|---|---|
| **Frontend** | React.js | 19.x |
| **Routing** | React Router DOM | 7.x |
| **HTTP Client** | Axios | 1.x |
| **Real-Time Client** | Socket.IO Client | 4.x |
| **Styling** | Plain CSS (no frameworks) | — |
| **Backend** | Node.js + Express.js | 16+ / 4.x |
| **Database** | MongoDB + Mongoose | Atlas / 7.x |
| **Authentication** | JWT + bcryptjs | 9.x / 2.x |
| **Real-Time Server** | Socket.IO | 4.x |
| **Dev Server** | Nodemon | 3.x |

---

## 📁 Project Structure

```
QUEUE/                              ← Monorepo root
├── .gitignore                      ← Root gitignore (full project push)
├── README.md
│
├── client/                         ← React Frontend
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── api/
│   │   │   ├── axios.js            ← Axios instance + JWT interceptor
│   │   │   └── services.js         ← All API service functions
│   │   ├── components/
│   │   │   ├── Layout.js / .css    ← Sidebar + main content wrapper
│   │   │   ├── Loader.js / .css    ← Loading spinner
│   │   │   ├── Navbar.js / .css    ← Top navigation bar
│   │   │   ├── ProtectedRoute.js   ← Role-based route guard
│   │   │   ├── Sidebar.js / .css   ← Dashboard sidebar navigation
│   │   │   ├── StatCard.js / .css  ← Metric display card
│   │   │   └── TokenCard.js / .css ← Queue token display card
│   │   ├── context/
│   │   │   ├── AuthContext.js      ← Global auth state (login/logout)
│   │   │   └── SocketContext.js    ← Socket.IO connection & events
│   │   ├── pages/
│   │   │   ├── public/
│   │   │   │   ├── Home.js         ← Landing page
│   │   │   │   ├── Login.js        ← Sign in page
│   │   │   │   └── Register.js     ← Registration page
│   │   │   ├── user/
│   │   │   │   ├── UserDashboard.js   ← User home with token stats
│   │   │   │   ├── GenerateToken.js   ← Token generation form
│   │   │   │   ├── QueueTracker.js    ← Live queue position tracker
│   │   │   │   └── MyTokens.js        ← Token history with filters
│   │   │   ├── staff/
│   │   │   │   ├── StaffDashboard.js  ← Staff overview & counters
│   │   │   │   └── QueueControl.js    ← Live queue control panel
│   │   │   └── admin/
│   │   │       ├── AdminDashboard.js  ← System overview
│   │   │       ├── Organizations.js   ← Organization CRUD
│   │   │       ├── Departments.js     ← Department CRUD
│   │   │       ├── Counters.js        ← Counter CRUD
│   │   │       ├── Users.js           ← User management
│   │   │       └── Analytics.js       ← Charts & KPI dashboard
│   │   ├── App.js                  ← Routes + context providers
│   │   ├── App.css                 ← Global design system (CSS variables)
│   │   └── index.js
│   ├── .env                        ← Frontend env vars (git-ignored)
│   ├── .env.example                ← Safe env template (committed)
│   ├── .gitignore
│   └── package.json
│
└── server/                         ← Express Backend
    ├── config/
    │   └── db.js                   ← MongoDB connection
    ├── controllers/
    │   ├── authController.js       ← Register, login, user management
    │   ├── organizationController.js
    │   ├── departmentController.js
    │   ├── counterController.js
    │   ├── tokenController.js      ← Token generation, queue control
    │   └── analyticsController.js  ← Stats aggregation
    ├── middleware/
    │   └── auth.js                 ← JWT protect + role authorize
    ├── models/
    │   ├── User.js
    │   ├── Organization.js
    │   ├── Department.js
    │   ├── Counter.js
    │   ├── Token.js
    │   └── Analytics.js
    ├── routes/
    │   ├── auth.js
    │   ├── organizations.js
    │   ├── departments.js
    │   ├── counters.js
    │   ├── tokens.js
    │   └── analytics.js
    ├── services/
    │   └── queueService.js         ← ETA calculation, queue sorting, stats
    ├── utils/
    │   └── generateToken.js        ← JWT token generator
    ├── seed.js                     ← Database seeder with demo data
    ├── index.js                    ← Server entry point
    ├── .env                        ← Backend env vars (git-ignored)
    ├── .gitignore
    └── package.json
```

---

## ✨ Features

### 🎫 Token Management
- Online queue token generation with unique department-based numbering
- Token format: `[PREFIX][3-digit number]` — e.g. `A101`, `B205`, `D301`
- Token statuses: `waiting` → `serving` → `completed` / `skipped` / `cancelled`
- Users can cancel their own waiting tokens

### 📡 Real-Time Queue Tracking
- Live queue position updates via Socket.IO (no page refresh needed)
- Instant ETA recalculation on every queue change
- Department-scoped rooms — users only receive updates for their queue

### ⏱️ Intelligent ETA Prediction
- Dynamic formula based on live queue depth, service time, and active counters:
```
ETA = (People Ahead × Avg Service Time) / Active Counters
```

### 🚨 Priority Queue Engine
- Three priority tiers with automatic reordering:
  - 🚨 **Emergency** — highest priority, served first
  - ⭐ **VIP** — second priority
  - 🟢 **Normal** — standard queue order
- Within the same priority, tokens are served in FIFO order

### 🖥️ Multi-Counter Support
- Departments support multiple simultaneous service counters
- Each counter tracks its current token and assigned staff
- Counter statuses: `open`, `busy`, `closed`
- ETA automatically adjusts based on number of active counters

### 📊 Executive Analytics Dashboard
- System-wide overview: users, organizations, tokens, completion rate
- Hourly traffic bar chart (today's data)
- Priority distribution chart
- Department token volume comparison
- Average wait time calculation

### 🔐 Security & Authentication
- JWT-based stateless authentication with configurable expiry
- bcryptjs password hashing (salt rounds: 10)
- Role-based access control on every protected route
- Axios interceptor auto-attaches Bearer token to all requests
- Auto-redirect to login on 401 responses

### 🏢 Multi-Organization Architecture
- Unlimited organizations, each with their own departments and counters
- Organization types: hospital, bank, government, service_center, salon, college, other
- Fully isolated queue data per department

---

## 🔑 System Roles

### 👤 User (Customer)
| Capability | Description |
|---|---|
| Register & Login | Create account and authenticate |
| Select Organization | Browse all active organizations |
| Select Department | Filter departments by organization |
| Generate Token | Get a Normal / VIP / Emergency token |
| Live Tracking | Monitor queue position in real-time |
| ETA View | See estimated waiting time |
| Cancel Token | Cancel a waiting token |
| Token History | View all past tokens with status filters |

### 🎛️ Staff (Operator)
| Capability | Description |
|---|---|
| Staff Dashboard | Overview of queue stats and counters |
| Queue Control Panel | Full live queue management interface |
| Call Next Token | Advance the queue to the next token |
| Mark Completed | Mark current service as done |
| Skip Token | Skip a token and move to next |
| Live Stats | Real-time waiting count, ETA, counter status |

### 🛡️ Admin (Administrator)
| Capability | Description |
|---|---|
| Admin Dashboard | System-wide KPI overview with greeting |
| Organization CRUD | Create, edit, deactivate organizations |
| Department CRUD | Manage departments with prefix & service time |
| Counter CRUD | Configure counters and assign staff |
| User Management | View all users, change roles, activate/deactivate |
| Analytics Dashboard | Charts, hourly traffic, priority & department stats |

---

## 🔄 Application Flow

### User Flow
```
Register / Login
      ↓
Select Organization
      ↓
Select Department & Priority
      ↓
Generate Token  →  Token: A101 | Position: #3 | ETA: 6 min
      ↓
Live Queue Tracker (Socket.IO updates automatically)
      ↓
Token called  →  "Please proceed to Counter 2"
      ↓
Service Completed
```

### Staff Flow
```
Login (staff role)
      ↓
Staff Dashboard  →  View counters & live stats
      ↓
Open Queue Control Panel
      ↓
Select Counter  →  Call Next Token
      ↓
Token served  →  Mark Complete / Skip
      ↓
Queue auto-updates for all connected users
```

### Admin Flow
```
Login (admin role)
      ↓
Admin Dashboard  →  System KPIs
      ↓
Manage Organizations → Departments → Counters → Users
      ↓
Analytics Dashboard  →  Charts & performance metrics
```

---

## ⚙️ Queue Logic & ETA Engine

### Priority Sorting
Tokens are sorted by priority weight, then by creation time (FIFO) within the same priority:

```
Priority Weight:  emergency = 0  |  vip = 1  |  normal = 2
Sort Order:       ASC weight  →  ASC createdAt
```

### ETA Calculation
```
ETA (minutes) = ceil( (Position × Avg Service Time) / Active Counters )

Example:
  Position        = 3
  Avg Service Time = 10 min
  Active Counters  = 2
  ETA             = ceil(3 × 10 / 2) = 15 min
```

ETA recalculates automatically on every queue event:
- New token generated
- Token called to counter
- Token completed, skipped, or cancelled


## 🗄️ Database Design

### Collections

#### `users`
```
name, email, password (hashed), phone, role (user|staff|admin),
organization (ref), department (ref), isActive, timestamps
```

#### `organizations`
```
name, type (hospital|bank|government|service_center|salon|college|other),
address, phone, email, description, isActive, createdBy (ref), timestamps
```

#### `departments`
```
name, organization (ref), description, avgServiceTime (minutes),
prefix (1-2 chars), isActive, currentTokenNumber, timestamps
```

#### `counters`
```
name, department (ref), organization (ref), assignedStaff (ref),
currentToken (ref), isActive, status (open|busy|closed), timestamps
```

#### `tokens`
```
tokenNumber, department (ref), organization (ref), user (ref),
counter (ref), status (waiting|serving|completed|skipped|cancelled),
priority (normal|vip|emergency), position, estimatedWaitTime,
servedAt, completedAt, notes, timestamps
```

#### `analytics`
```
organization (ref), department (ref), date, totalTokens,
completedTokens, skippedTokens, cancelledTokens,
avgWaitTime, peakHour, hourlyData [{hour, count}], timestamps
```

---

### Auth Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/auth/register` | Public | Register new user |
| `POST` | `/auth/login` | Public | Login and receive JWT |
| `GET` | `/auth/me` | Private | Get current user profile |
| `GET` | `/auth/users` | Admin | Get all users |
| `PUT` | `/auth/users/:id` | Admin | Update user role / status |

**POST `/auth/register`**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "+1-555-000-0001",
  "role": "user"
}
```

**POST `/auth/login`**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

---

### Organization Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/organizations` | Public | List all active organizations |
| `GET` | `/organizations/:id` | Public | Get single organization |
| `POST` | `/organizations` | Admin | Create organization |
| `PUT` | `/organizations/:id` | Admin | Update organization |
| `DELETE` | `/organizations/:id` | Admin | Deactivate organization |

---

### Department Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/departments` | Public | List departments (filter: `?organization=id`) |
| `GET` | `/departments/:id` | Public | Get single department |
| `POST` | `/departments` | Admin | Create department |
| `PUT` | `/departments/:id` | Admin | Update department |
| `DELETE` | `/departments/:id` | Admin | Deactivate department |

---

### Counter Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/counters` | Private | List counters (filter: `?department=id&organization=id`) |
| `POST` | `/counters` | Admin | Create counter |
| `PUT` | `/counters/:id` | Admin / Staff | Update counter |
| `DELETE` | `/counters/:id` | Admin | Deactivate counter |

---

### Token Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/tokens/generate` | User | Generate a new queue token |
| `GET` | `/tokens/my` | User | Get current user's token history |
| `GET` | `/tokens/:id` | Private | Get token with live position & ETA |
| `GET` | `/tokens/queue/:deptId` | Private | Get full department queue + stats |
| `POST` | `/tokens/call-next` | Staff / Admin | Call next token for a counter |
| `PUT` | `/tokens/:id/status` | Staff / Admin | Update token status |
| `PUT` | `/tokens/:id/cancel` | User | Cancel own waiting token |

**POST `/tokens/generate`**
```json
{
  "organization": "org_id",
  "department": "dept_id",
  "priority": "normal"
}
```

**POST `/tokens/call-next`**
```json
{
  "counterId": "counter_id"
}
```

**PUT `/tokens/:id/status`**
```json
{
  "status": "completed",
  "notes": "Optional notes"
}
```

---


## 🛠️ Installation & Setup

### Prerequisites

| Requirement | Version |
|---|---|
| Node.js | v16 or higher |
| npm | v8 or higher |
| MongoDB | Local (v6+) or Atlas cloud |
| Git | Any recent version |

---

### Step 1 — Clone the Repository

```bash
git clone https://github.com/your-username/smartqueue.git
cd smartqueue
```

---

### Step 2 — Install All Dependencies

```bash
npm run install-all
```

Or install manually:
```bash
# Root
npm install

# Backend
cd server && npm install

# Frontend
cd ../client && npm install
```

---

### Step 3 — Start the Development Servers

```bash
npm run dev
```

## 👤 Demo Accounts

After running `npm run seed`, the following accounts are available:

| Role | Email | Password | Department |
|---|---|---|---|
| Admin | admin@demo.com | admin123 | — |
| Staff | staff@demo.com | staff123 | Hospital — Cardiology |
| Staff | staff2@demo.com | staff123 | Bank — Account Opening |
| User | user@demo.com | user123 | — |


# GrooveX 🕺💃
> A comprehensive, modern management platform for the **GrooveX Dance Team**, featuring a React-based client interface and a Node.js/Express REST API backend.

This monorepo contains the full source code for the GrooveX platform, including member dashboards, registration management, events calendar, performance analytics, gallery display, and administrative controls.

---

## 🚀 Key Features

*   **Member Dashboard:** Tailored workspace for members to view announcements, submit updates, and manage profile information.
*   **Admin Dashboard & Analytics:** Comprehensive charts, performance metrics, and administrative panels to manage events, registrations, members, and achievements.
*   **Event Management:** Dynamic event listings, registration forms, and registration tracking.
*   **Media Gallery:** Cloud-powered media upload and public gallery feed.
*   **Firebase Integration:** Supports Firebase authentication with a flexible fallback mock authentication mode for local development.
*   **Cloudinary Integration:** Easy media uploads and storage management in production.

---

## 🛠️ Tech Stack

### Frontend
*   **Framework:** React 19 (via Vite)
*   **Styling:** Tailwind CSS v4, Framer Motion (animations), Lucide React (icons)
*   **Forms:** React Hook Form
*   **Routing:** React Router DOM v6
*   **Analytics & Charts:** Recharts

### Backend
*   **Runtime & Server:** Node.js, Express.js
*   **Database:** MongoDB via Mongoose
*   **Storage & CDN:** Cloudinary SDK
*   **Authentication:** Firebase Admin SDK (with optional mock fallback)
*   **File Handling:** Multer

---

## 📂 Project Structure

```text
GrooveX/
├── backend/                  # Node.js + Express API Backend
│   ├── src/
│   │   ├── config/           # Database, Firebase, and Cloudinary configurations
│   │   ├── controllers/      # Route controllers (logic)
│   │   ├── middlewares/      # Express middlewares (auth, file uploads)
│   │   ├── models/           # Mongoose schemas (MongoDB)
│   │   ├── routes/           # Express routers mapping API endpoints
│   │   ├── app.js            # Express application entry point
│   │   └── seed.js           # Database seed script for dummy data
│   ├── uploads/              # Local folder fallback for file uploads
│   ├── .env.example          # Environment template for backend
│   └── package.json
│
├── frontend/                 # React SPA Frontend (Vite)
│   ├── public/               # Static assets
│   ├── src/
│   │   ├── assets/           # Media files & stylesheets
│   │   ├── components/       # Reusable components (Navbar, Footer, Backgrounds)
│   │   ├── context/          # Context API state (Authentication context)
│   │   ├── pages/            # Application pages (Home, Events, MemberDashboard, etc.)
│   │   ├── services/         # Axios API connection layer
│   │   ├── App.jsx           # Main React component & Routing
│   │   └── main.jsx          # Application entry point
│   ├── .env.example          # Environment template for frontend
│   └── package.json
│
└── .gitignore                # Root gitignore ignoring node_modules, .env, and dist outputs
```

---

## 💻 Local Setup & Installation

### 1. Prerequisites
Make sure you have the following installed on your machine:
*   [Node.js](https://nodejs.org/) (v18 or higher recommended)
*   [MongoDB](https://www.mongodb.com/try/download/community) (Local instance or MongoDB Atlas URI)

---

### 2. Backend Setup
1. Open a terminal and navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Install the backend dependencies:
   ```bash
   npm install
   ```
3. Copy the environment template file:
   *   **On Windows:**
       ```powershell
       copy .env.example .env
       ```
   *   **On macOS/Linux:**
       ```bash
       cp .env.example .env
       ```
4. Open the `.env` file and configure your database URI and credentials (if using Firebase or Cloudinary in production). Locally, the defaults are configured to:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/groovex
   NODE_ENV=development
   ```
5. **(Optional) Seed the Database**: To populate your database with dummy data for events, members, announcements, etc., run the seed script:
   ```bash
   npm run seed
   ```
6. Start the backend server:
   *   **Development Mode (auto-reloads on file change):**
       ```bash
       npm run dev
       ```
   *   **Production Mode:**
       ```bash
       npm run start
       ```

---

### 3. Frontend Setup
1. Open a new terminal window and navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Install the frontend dependencies:
   ```bash
   npm install
   ```
3. Copy the environment template file:
   *   **On Windows:**
       ```powershell
       copy .env.example .env
       ```
   *   **On macOS/Linux:**
       ```bash
       cp .env.example .env
       ```
4. Open `.env` and verify the settings. To develop offline or without a production Firebase instance, ensure mock auth is enabled:
   ```env
   VITE_API_URL=http://localhost:5000/api
   VITE_USE_MOCK_AUTH=true
   ```
5. Start the frontend Vite development server:
   ```bash
   npm run dev
   ```

---

## 📡 API Endpoints

The backend exposes the following API routes under the `/api` prefix:

| Prefix | Description | Associated Files/Logic |
| :--- | :--- | :--- |
| `/api/auth` | Authentication endpoints (login, register, session verification) | `authRoutes.js` |
| `/api/members` | Member profiles, dashboards, and member statistics | `memberRoutes.js` |
| `/api/events` | Event creation, schedule management, and listings | `eventRoutes.js` |
| `/api/registrations` | Event registrations management | `registrationRoutes.js` |
| `/api/gallery` | Uploading and fetching pictures/videos | `galleryRoutes.js` |
| `/api/announcements` | Global announcements/notices | `announcementRoutes.js` |
| `/api/leadership` | Leadership members / staff hierarchy listings | `leadershipRoutes.js` |
| `/api/achievements` | Achievements, trophies, and milestones showcase | `achievementRoutes.js` |
| `/api/analytics` | Admin stats, registration counts, and team metrics | `analyticsRoutes.js` |

---

## 🤝 Contributing & Guidelines

1. **Keep Dependencies Clean:** Do not commit `node_modules/` or build folders (`dist/`). Ensure the root `.gitignore` remains active.
2. **Environment Protection:** Never commit your production `.env` files. Modify the `.env.example` file instead when adding new environment configurations.

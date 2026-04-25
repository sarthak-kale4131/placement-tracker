# 🎓 PlaceTrack — AI-Powered Student Placement Tracker with Voice Assistant Jimmie

<div align="center">

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Chart.js](https://img.shields.io/badge/Chart.js-FF6384?style=for-the-badge&logo=chart.js&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)

**A full-stack, production-level student placement management system featuring an AI recommendation engine, interactive analytics dashboards, and a voice-enabled AI assistant named "Jimmie".**

[Features](#-features) •
[Tech Stack](#-tech-stack) •
[Getting Started](#-getting-started) •
[Project Structure](#-project-structure) •
[API Reference](#-api-reference) •
[Voice Commands](#-jimmie-voice-commands)

</div>

---

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Database Setup](#database-setup)
  - [Running the Application](#running-the-application)
- [Demo Credentials](#-demo-credentials)
- [Project Structure](#-project-structure)
- [Architecture](#-architecture)
- [API Reference](#-api-reference)
- [Jimmie Voice Commands](#-jimmie-voice-commands)
- [Database Schema](#-database-schema)
- [AI & Algorithms](#-ai--algorithms)
- [Screenshots](#-screenshots)
- [Contributing](#-contributing)
- [License](#-license)

---

## ✨ Features

### 🧑‍🎓 Student Portal
- **Personalized Dashboard** — View CGPA, total score, placement probability, and active applications at a glance
- **AI Recommendations** — Get company recommendations based on your skills, CGPA, and test scores with match percentages
- **Companies Hiring Board** — Browse all active job listings with package details, required skills, and one-click apply
- **Application Tracker** — Track all your applications and their statuses (Pending, Shortlisted, Accepted, Rejected)
- **Student Leaderboard** — See your ranking among peers with a podium-style top 3 and full ranking table
- **Success Stories Blog** — Read blog-style placement experiences with tips from successful seniors

### 🏢 Recruiter Portal
- **Job Posting** — Create and manage job listings with package, skills, CGPA requirements, and deadlines
- **Student Database** — Browse all students with their skills, scores, and placement status
- **Application Management** — Review applications and update statuses (shortlist, accept, reject)

### 👨‍💼 Admin Portal
- **Analytics Dashboard** — Interactive Chart.js visualizations with 4 chart types:
  - 📈 Year-wise placement trends (Line chart, 2020-2025)
  - 💰 Average package growth trends (Line chart)
  - 📊 Branch-wise placement distribution (Bar chart)
  - 🍩 Company application distribution (Doughnut chart)
- **At-Risk Student Detection** — AI-powered identification of students who need academic support
- **User Management** — View and manage all users across roles

### 🤖 Jimmie — AI Voice Assistant
- **Voice Input** — Click the mic and speak naturally (uses Web Speech API)
- **Natural Language Processing** — Keyword-based intent detection with 9 intent types
- **Voice Output** — Jimmie responds using text-to-speech
- **Smart Database Queries** — Fetches real-time data from the database to answer questions
- **Quick Action Buttons** — Pre-built common queries for fast access
- **Text Input Fallback** — Type queries when voice isn't available

### 🎨 Design
- **Premium Dark Mode UI** — Glassmorphism cards, gradient accents, and smooth animations
- **Fully Responsive** — Works across desktop and tablet viewports
- **Micro-interactions** — Hover effects, progress bars, animated transitions
- **Modern Typography** — Google Fonts (Inter) for a polished look

---

## 🛠 Tech Stack

### Backend
| Technology | Purpose |
|---|---|
| **Node.js** | Server runtime |
| **Express.js** | REST API framework |
| **MySQL 8** | Relational database |
| **mysql2** | MySQL driver with promise support |
| **JWT** | Stateless authentication |
| **bcryptjs** | Password hashing |
| **cors** | Cross-origin resource sharing |
| **dotenv** | Environment variables |

### Frontend
| Technology | Purpose |
|---|---|
| **React 19** | UI framework |
| **Vite 8** | Build tool & dev server |
| **React Router v7** | Client-side routing |
| **Axios** | HTTP client with interceptors |
| **Chart.js + react-chartjs-2** | Interactive data visualizations |
| **Tailwind CSS v4** | Utility-first styling |
| **Web Speech API** | Voice input (STT) & output (TTS) |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18 or higher
- **MySQL** 8.0 or higher
- **npm** v9 or higher
- **Google Chrome** (recommended, for voice assistant support)

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd "DSA PROJECT"
   ```

2. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

### Database Setup

1. **Start MySQL server** (if not already running)

2. **Configure database credentials**

   Edit `backend/.env` with your MySQL credentials:
   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=placement_tracker
   DB_PORT=3306
   JWT_SECRET=jimmie_placement_tracker_secret_key_2024
   PORT=5001
   ```

3. **Import the database schema and seed data**
   ```bash
   mysql -u root -p < backend/models/schema.sql
   ```
   This creates the `placement_tracker` database with 8 tables and populates it with sample data including 10 students, 8 companies, test scores, success stories, and 6 years of historical placement data.

4. **Update seed user passwords** (the seed data uses placeholder hashes)
   ```bash
   cd backend
   node -e "
   const bcrypt = require('bcryptjs');
   const mysql = require('mysql2/promise');
   require('dotenv').config();
   (async () => {
     const db = await mysql.createConnection({
       host: process.env.DB_HOST,
       user: process.env.DB_USER,
       password: process.env.DB_PASSWORD,
       database: process.env.DB_NAME
     });
     const hash = await bcrypt.hash('password123', 10);
     await db.query('UPDATE users SET password = ?', [hash]);
     console.log('✅ All seed passwords updated to: password123');
     await db.end();
   })();
   "
   ```

### Running the Application

1. **Start the backend server** (Terminal 1)
   ```bash
   cd backend
   npm start
   ```
   Server runs on `http://localhost:5001`

2. **Start the frontend dev server** (Terminal 2)
   ```bash
   cd frontend
   npm run dev
   ```
   App runs on `http://localhost:5173`

3. **Open in browser**

   Navigate to **http://localhost:5173** in Google Chrome

---

## 🔑 Demo Credentials

All demo accounts use the password: `password123`

| Role | Email | Name | Features |
|---|---|---|---|
| 🧑‍🎓 **Student** | `arjun@student.edu` | Arjun Sharma | Dashboard, Companies, Applications, Leaderboard, Stories, Jimmie |
| 🏢 **Recruiter** | `deepak@google.com` | Deepak Verma | Job Posting, Student Database, Application Management |
| 👨‍💼 **Admin** | `admin@college.edu` | Admin TPO | Analytics Charts, At-Risk Detection, User Management |

> **Tip:** The login page has a "Demo Credentials" section at the bottom. Click any email to auto-fill the form.

---

## 📁 Project Structure

```
DSA PROJECT/
├── README.md
│
├── backend/                          # Express.js REST API
│   ├── server.js                     # Entry point — Express setup & route mounting
│   ├── package.json                  # Backend dependencies
│   ├── .env                          # Environment variables (DB, JWT, Port)
│   │
│   ├── config/
│   │   └── db.js                     # MySQL2 connection pool (promise-based)
│   │
│   ├── middleware/
│   │   ├── auth.js                   # JWT token verification middleware
│   │   └── roleCheck.js              # Role-based access control factory
│   │
│   ├── models/
│   │   └── schema.sql                # Full DB schema (8 tables) + seed data
│   │
│   ├── controllers/
│   │   ├── authController.js         # Register & Login (bcrypt + JWT)
│   │   ├── studentController.js      # Profile, Leaderboard, Test Scores
│   │   ├── companyController.js      # CRUD, Filtering, Hiring Board
│   │   ├── applicationController.js  # Apply, Track, Status Management
│   │   ├── recommendationController.js # AI-powered company matching
│   │   ├── adminController.js        # Analytics, At-Risk, User Management
│   │   ├── storyController.js        # Success Stories CRUD
│   │   └── jimmieController.js       # NLP Intent Detection + DB Queries
│   │
│   └── routes/
│       ├── auth.js                   # POST /register, /login, GET /me
│       ├── students.js               # Profile, Leaderboard, Test Scores
│       ├── companies.js              # CRUD + Hiring Board
│       ├── applications.js           # Apply, Track, Update Status
│       ├── recommendations.js        # AI Recommendations
│       ├── admin.js                  # Analytics, At-Risk, Users
│       ├── stories.js                # Success Stories
│       └── jimmie.js                 # Voice Assistant Endpoint
│
├── frontend/                         # React + Vite SPA
│   ├── index.html                    # HTML entry with SEO meta tags
│   ├── vite.config.js                # Vite config + Tailwind + API proxy
│   ├── package.json                  # Frontend dependencies
│   │
│   └── src/
│       ├── main.jsx                  # React entry point
│       ├── App.jsx                   # Routing + Layout + Auth wrapping
│       ├── index.css                 # Design system (glassmorphism, gradients)
│       │
│       ├── api/
│       │   └── axios.js              # Axios instance with JWT interceptor
│       │
│       ├── context/
│       │   └── AuthContext.jsx        # Auth state (login, register, logout)
│       │
│       ├── components/
│       │   ├── Navbar.jsx             # Role-based navigation bar
│       │   ├── ProtectedRoute.jsx     # Route guard with role checking
│       │   └── Jimmie/
│       │       ├── JimmieAssistant.jsx # Voice assistant UI component
│       │       └── useJimmie.js       # Custom hook (STT + TTS + API)
│       │
│       └── pages/
│           ├── Login.jsx              # Login with demo credential buttons
│           ├── Register.jsx           # Registration with role selection
│           │
│           ├── student/
│           │   ├── StudentDashboard.jsx # Stats, Skills, Recommendations
│           │   ├── Companies.jsx       # Hiring board with Apply buttons
│           │   ├── Applications.jsx    # Application tracking table
│           │   ├── Leaderboard.jsx     # Podium + ranking table
│           │   └── Stories.jsx         # Blog-style success stories
│           │
│           ├── recruiter/
│           │   ├── RecruiterDashboard.jsx # Job listings overview
│           │   ├── PostJob.jsx          # Create new job posting
│           │   └── MatchedStudents.jsx  # Browse student database
│           │
│           └── admin/
│               ├── AdminDashboard.jsx   # Chart.js analytics (4 charts)
│               ├── AtRiskStudents.jsx   # At-risk detection alerts
│               └── ManageUsers.jsx      # User management table
```

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    FRONTEND (React + Vite)               │
│                   http://localhost:5173                   │
│                                                          │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌─────────┐ │
│  │ Student  │  │ Recruiter│  │  Admin   │  │ Jimmie  │ │
│  │Dashboard │  │Dashboard │  │Dashboard │  │Assistant│ │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬────┘ │
│       │              │              │              │      │
│  ┌────┴──────────────┴──────────────┴──────────────┴────┐│
│  │              Axios HTTP Client (JWT Auth)             ││
│  └──────────────────────┬───────────────────────────────┘│
└─────────────────────────┼────────────────────────────────┘
                          │ REST API Calls
                          │ (Proxied via Vite)
┌─────────────────────────┼────────────────────────────────┐
│                    BACKEND (Express.js)                    │
│                   http://localhost:5001                    │
│                                                           │
│  ┌─────────────────────────────────────────────────────┐ │
│  │                  Middleware Layer                     │ │
│  │           JWT Auth  │  Role Check  │  CORS           │ │
│  └─────────┬───────────┴──────────────┴─────────────────┘ │
│            │                                              │
│  ┌─────────┴───────────────────────────────────────────┐ │
│  │                  Controller Layer                    │ │
│  │  Auth │ Student │ Company │ App │ Rec │ Admin │ AI  │ │
│  └─────────┬───────────────────────────────────────────┘ │
│            │                                              │
│  ┌─────────┴───────────────────────────────────────────┐ │
│  │               AI / Business Logic                    │ │
│  │  • Recommendation Engine (skill matching + scoring)  │ │
│  │  • Risk Detection (composite score thresholds)       │ │
│  │  • NLP Intent Detector (keyword-based + entity       │ │
│  │    extraction for Jimmie)                            │ │
│  └─────────┬───────────────────────────────────────────┘ │
└────────────┼──────────────────────────────────────────────┘
             │
┌────────────┼──────────────────────────────────────────────┐
│            ▼                                              │
│     MySQL Database (placement_tracker)                    │
│                                                           │
│  ┌────────┐ ┌──────────┐ ┌───────────┐ ┌──────────────┐ │
│  │ users  │ │ students │ │ companies │ │ applications │ │
│  └────────┘ └──────────┘ └───────────┘ └──────────────┘ │
│  ┌────────┐ ┌──────────┐ ┌───────────┐ ┌──────────────┐ │
│  │ tests  │ │ stories  │ │recruiters │ │   history    │ │
│  └────────┘ └──────────┘ └───────────┘ └──────────────┘ │
└───────────────────────────────────────────────────────────┘
```

---

## 📡 API Reference

All API routes are prefixed with `/api`. Protected routes require a `Bearer <token>` in the `Authorization` header.

### Authentication
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | ❌ | Register a new user (student/recruiter) |
| `POST` | `/api/auth/login` | ❌ | Login and receive JWT token |
| `GET` | `/api/auth/me` | ✅ | Get current user profile |

### Students
| Method | Endpoint | Auth | Role | Description |
|---|---|---|---|---|
| `GET` | `/api/students/profile` | ✅ | Student | Get student profile with scores |
| `PUT` | `/api/students/profile` | ✅ | Student | Update profile (CGPA, skills, etc.) |
| `GET` | `/api/students/all` | ✅ | Admin/Recruiter | Get all students |
| `GET` | `/api/students/leaderboard` | ✅ | Any | Get top 20 students by score |
| `PUT` | `/api/students/test-scores` | ✅ | Student | Update test scores |

### Companies
| Method | Endpoint | Auth | Role | Description |
|---|---|---|---|---|
| `GET` | `/api/companies` | ✅ | Any | List companies (with filters) |
| `GET` | `/api/companies/hiring` | ✅ | Any | Get actively hiring companies |
| `GET` | `/api/companies/:id` | ✅ | Any | Get single company details |
| `POST` | `/api/companies` | ✅ | Recruiter | Create new job posting |
| `PUT` | `/api/companies/:id` | ✅ | Recruiter | Update job posting |
| `DELETE` | `/api/companies/:id` | ✅ | Admin | Delete company |

### Applications
| Method | Endpoint | Auth | Role | Description |
|---|---|---|---|---|
| `POST` | `/api/applications/apply` | ✅ | Student | Apply to a company |
| `GET` | `/api/applications/my` | ✅ | Student | Get student's applications |
| `GET` | `/api/applications/company/:id` | ✅ | Recruiter/Admin | Get applications for a company |
| `PUT` | `/api/applications/:id/status` | ✅ | Recruiter/Admin | Update application status |

### Recommendations
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/recommendations` | ✅ | Get AI recommendations for current user |
| `GET` | `/api/recommendations/:id` | ✅ | Get recommendations for specific user |

### Admin
| Method | Endpoint | Auth | Role | Description |
|---|---|---|---|---|
| `GET` | `/api/admin/analytics` | ✅ | Admin | Dashboard analytics + historical data |
| `GET` | `/api/admin/at-risk` | ✅ | Admin | Get at-risk students |
| `GET` | `/api/admin/users` | ✅ | Admin | Get all users |

### Stories
| Method | Endpoint | Auth | Role | Description |
|---|---|---|---|---|
| `GET` | `/api/stories` | ✅ | Any | Get all success stories |
| `GET` | `/api/stories/:id` | ✅ | Any | Get single story |
| `POST` | `/api/stories` | ✅ | Student | Create a success story |

### Jimmie (Voice Assistant)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/jimmie` | ✅ | Process natural language query |

**Request Body:**
```json
{
  "text": "Which companies are hiring?"
}
```

**Response:**
```json
{
  "intent": "get_companies",
  "response": "Currently 6 companies are actively hiring: Google (35.0 LPA), Amazon (32.0 LPA)...",
  "data": [...]
}
```

---

## 🗣 Jimmie Voice Commands

Jimmie understands natural language and supports these intents:

| Intent | Example Commands |
|---|---|
| **Companies Hiring** | "Which companies are hiring?", "Show me current openings", "What jobs are available?" |
| **Package Info** | "What package does Google offer?", "How much does Amazon pay?", "Salary at Microsoft?" |
| **Eligibility Check** | "Am I eligible for Google?", "Can I apply to Amazon?", "Do I qualify for Flipkart?" |
| **Recommendations** | "Recommend companies for me", "Which companies should I apply to?", "Suggest best matches" |
| **At-Risk Students** | "Who are at risk students?", "Show struggling students", "Students in danger" |
| **Rankings** | "Show top students", "Who is ranked #1?", "Show leaderboard" |
| **Student Profile** | "Show my profile", "What are my scores?", "My placement status" |
| **Stories** | "Show success stories", "Placement experiences", "Student blogs" |
| **Help** | "What can you do?", "Help me", "Show commands" |

### How to Use Jimmie

1. Click the **🤖 floating button** at the bottom-right corner
2. Either **click the mic button** 🎙️ and speak, or **type** your query
3. Jimmie will respond with **voice (text-to-speech)** and **text**
4. Use the **quick action buttons** for common queries

> **Note:** Voice input requires **Google Chrome** or **Microsoft Edge**. Other browsers will only support text input.

---

## 🗄 Database Schema

The system uses **8 MySQL tables**:

```
┌──────────────────┐     ┌──────────────────┐
│      users       │     │    recruiters     │
│──────────────────│     │──────────────────│
│ id (PK)          │◄────│ user_id (FK)     │
│ name             │     │ company_name     │
│ email (UNIQUE)   │     │ designation      │
│ password (hash)  │     └──────────────────┘
│ role (enum)      │
│ created_at       │     ┌──────────────────┐
└──────┬───────────┘     │    companies     │
       │                 │──────────────────│
       │    ┌────────────│ id (PK)          │
       │    │            │ name             │
┌──────┴────┴──────┐     │ package_lpa      │
│    students      │     │ min_cgpa         │
│──────────────────│     │ required_skills  │
│ id (PK)          │     │ job_role         │
│ user_id (FK)     │     │ hiring_status    │
│ cgpa             │     │ last_date        │
│ branch           │     │ created_by (FK)  │
│ skills           │     └────────┬─────────┘
│ os/dbms/dsa_marks│              │
│ risk_level       │     ┌────────┴─────────┐
│ placement_status │     │  applications    │
└──────┬───────────┘     │──────────────────│
       │                 │ student_id (FK)  │
       ├────────────────►│ company_id (FK)  │
       │                 │ status (enum)    │
       │                 │ score            │
       │                 └──────────────────┘
┌──────┴───────────┐
│      tests       │     ┌──────────────────┐
│──────────────────│     │     stories      │
│ student_id (FK)  │     │──────────────────│
│ aptitude_score   │     │ student_id (FK)  │
│ coding_score     │     │ title            │
│ interview_score  │     │ company_name     │
│ test_date        │     │ description      │
└──────────────────┘     │ tips, tags       │
                         └──────────────────┘
┌──────────────────┐
│ placement_history│  ← Historical data for analytics charts
│──────────────────│
│ year             │
│ total_students   │
│ placed_students  │
│ avg_package      │
│ highest_package  │
│ top_recruiter    │
└──────────────────┘
```

### Seed Data Included
- **10 students** across Computer Science, IT, Electronics, and Mechanical branches
- **2 recruiters** (Google, Amazon)
- **1 admin** (TPO)
- **8 companies** (Google, Amazon, Microsoft, TCS, Infosys, Flipkart, Wipro, Adobe)
- **10 test score records** with aptitude, coding, and interview scores
- **11 applications** with various statuses
- **4 success stories** with detailed blog content and tips
- **6 years of historical data** (2020-2025) for analytics charts

---

## 🧠 AI & Algorithms

### Recommendation Engine

The recommendation engine scores each company for a student using a multi-factor formula:

```
Score = CGPA Score (0-25) + Skill Match (0-35) + Category Bonuses (0-30)

CGPA Score:
  • student.cgpa >= company.min_cgpa  → 25 points
  • else → max(0, 25 - (min_cgpa - cgpa) × 10)

Skill Match:
  • (matched_skills / required_skills) × 35

Category Bonuses:
  • OS > 80 + System Company (Microsoft/IBM/Oracle)    → +15
  • DSA > 80 + Product Company (Google/Amazon/Flipkart) → +15
  • CGPA > 8 + Package >= 20 LPA                       → +10
  • DBMS > 80 + SQL required                           → +5
```

### At-Risk Detection

Students are classified based on a composite score:

```
Score = CGPA × 10 + Aptitude + Coding + Interview

  Score < 150  →  🔴 High Risk
  Score < 200  →  🟡 Medium Risk
  Score >= 200 →  🟢 Low Risk
```

### NLP Intent Detection (Jimmie)

Jimmie uses keyword-based intent detection with entity extraction:

1. **Tokenize** input text (lowercase, split)
2. **Match keywords** against 9 intent categories
3. **Extract entities** (company names, student names)
4. **Query database** based on detected intent
5. **Format response** as natural language
6. **Speak response** using Text-to-Speech

---

## 📸 Screenshots

### Login Page
- Premium dark-mode design with glassmorphism card
- Demo credential buttons for quick access
- Role-based routing after login

### Student Dashboard
- 4 stat cards: CGPA, Total Score, Placement Chance, Applications
- Skills & Scores with animated progress bars
- Top 4 AI Recommendations with match percentages
- Recent applications table

### Companies Hiring Board
- Card grid layout with package, skills, and CGPA requirements
- Active/Closed/Upcoming status badges
- One-click "Apply Now" functionality

### Student Leaderboard
- 🥇🥈🥉 Podium-style top 3
- Full ranking table with all scores
- Branch and CGPA information

### Success Stories Blog
- ⭐ Featured story with full excerpt
- Card grid with tags, package info, and author
- Detailed article view with tips section

### Admin Analytics Dashboard
- 4 interactive Chart.js visualizations
- Year-wise placement trends (2020-2025)
- Overview cards with key metrics

### Jimmie AI Assistant
- Floating 🤖 button with chat panel
- Voice input (mic) + text input
- Quick action buttons for common queries
- Real-time database query responses

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is built for educational and academic purposes.

---

<div align="center">

**Built with ❤️ by Sarthak Kale**

*AI-Powered Student Placement Tracker with Voice Assistant Jimmie*

</div>

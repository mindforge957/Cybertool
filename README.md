# 🛡️ SecureLab Pro

**Cybersecurity Awareness & Phishing Simulation SaaS Platform**

A full-stack platform that helps organizations train users to recognize risky permission requests and improve security awareness through simulations and analytics.

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)

### 1. Clone & Install

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Configure Environment

Copy `.env.example` to `.env` in the root directory and fill in your credentials:

```env
MONGO_URI=mongodb+srv://user:password@cluster.mongodb.net/securelab
JWT_SECRET=your_super_secret_key
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

### 3. Run

```bash
# Terminal 1 — Start backend
cd server
node server.js

# Terminal 2 — Start frontend
cd client
npm run dev
```

Visit `http://localhost:5173` 🎉

---

## 📋 Features

| Module | Description |
|--------|-------------|
| 🔐 **Authentication** | JWT with HttpOnly cookies, bcrypt password hashing, role-based access |
| 🏢 **Organizations** | Create teams, invite members via codes, manage members |
| ⚡ **Simulation Builder** | Create camera/location permission simulations with custom themes |
| 🎯 **Permission Simulation** | Public shareable pages with real browser permission prompts |
| 📊 **Analytics Dashboard** | Charts (Recharts), risk distribution, device breakdown, activity logs |
| 🤖 **AI Risk Insights** | Rule-based behavioral analysis with actionable recommendations |
| 🏆 **Leaderboard** | Awareness rankings across your organization |
| 💳 **Billing** | 3-tier pricing (Free/Pro/Enterprise), Stripe-ready |
| 📧 **Email** | Send simulation links via Gmail SMTP |
| 📄 **Reports** | Export CSV analytics and text reports |

---

## 🛡️ Security & Ethics

- ⚠️ All simulation pages display: **"This is a cybersecurity awareness training simulation"**
- ✅ No hidden data collection
- ✅ No real phishing
- ✅ Explicit user consent required
- ✅ Browser APIs used only after user interaction

---

## 📁 Project Structure

```
├── client/          # React + Vite + TailwindCSS frontend
│   ├── src/
│   │   ├── components/  # Navbar, Sidebar
│   │   ├── context/     # AuthContext
│   │   ├── pages/       # All page components
│   │   └── services/    # Axios API layer
│   └── ...
├── server/          # Express.js backend
│   ├── config/      # DB connection
│   ├── controllers/ # Route handlers
│   ├── middleware/   # Auth, RBAC
│   ├── models/      # Mongoose schemas
│   ├── routes/      # API routes
│   └── services/    # Risk engine, email, insights
├── .env             # Environment variables
└── README.md
```

---

## 🔌 API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | ✗ | Register |
| POST | `/api/auth/login` | ✗ | Login |
| GET | `/api/auth/me` | ✓ | Current user |
| POST | `/api/org/create` | ✓ | Create org |
| POST | `/api/org/invite` | ✓ Admin | Invite member |
| POST | `/api/simulation/create` | ✓ Admin | Create simulation |
| GET | `/api/simulation/public/:link` | ✗ | Public simulation |
| POST | `/api/track` | ✗ | Log event |
| GET | `/api/analytics` | ✓ Admin | Get analytics |
| GET | `/api/analytics/leaderboard` | ✓ | Rankings |
| POST | `/api/billing/checkout` | ✓ Admin | Upgrade plan |

---

## 🎨 Tech Stack

- **Frontend**: React 18, Vite, TailwindCSS 3, Recharts, Lucide Icons
- **Backend**: Node.js, Express, Mongoose
- **Database**: MongoDB Atlas
- **Auth**: JWT (HttpOnly cookies), bcrypt
- **Email**: Nodemailer (Gmail SMTP)

---

Built with ❤️ for cybersecurity awareness

# 🚀 SecureLab Pro — Deployment Guide

## Architecture

```
┌─────────────────────┐       ┌──────────────────────┐
│   Vercel (Frontend)  │──API──│   Render (Backend)    │
│   React + Vite SPA   │       │   Express + Node.js   │
│   Static files       │       │   REST API            │
└─────────────────────┘       └──────┬───────────────┘
                                     │
                              ┌──────┴───────────────┐
                              │  MongoDB Atlas (DB)   │
                              └──────────────────────┘
```

---

## Step 1: Push to GitHub

```bash
cd "c:\Users\csrni\OneDrive\Documents\Desktop\cyber tool"

git init
git add .
git commit -m "SecureLab Pro - Full SaaS Platform"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/securelab-pro.git
git push -u origin main
```

> ⚠️ Make sure `.env` is in `.gitignore` (it already is). Never push real secrets!

---

## Step 2: Deploy Backend on Render

### 2a. Create a Render account
Go to [render.com](https://render.com) and sign up (free tier available).

### 2b. Create New Web Service
1. Click **"New +"** → **"Web Service"**
2. Connect your GitHub repo
3. Configure:

| Setting | Value |
|---------|-------|
| **Name** | `securelab-api` |
| **Root Directory** | `server` |
| **Runtime** | `Node` |
| **Build Command** | `npm install` |
| **Start Command** | `node server.js` |
| **Plan** | Free |

### 2c. Add Environment Variables
In the Render dashboard → **Environment** tab, add these:

| Key | Value |
|-----|-------|
| `NODE_ENV` | `production` |
| `PORT` | `5000` |
| `MONGO_URI` | `mongodb+srv://csrnithini2020_db_user:N%21thin%40555%24@tool.c7rbhts.mongodb.net/securelab?appName=tool` |
| `JWT_SECRET` | `securelab_prod_jwt_secret_2026` |
| `JWT_EXPIRES_IN` | `7d` |
| `EMAIL_USER` | `csrnithini2020@gmail.com` |
| `EMAIL_PASS` | `tzusrtkaivbwupxr` |
| `CLIENT_URL` | *(set this AFTER deploying frontend — e.g. `https://securelab-pro.vercel.app`)* |

### 2d. Deploy
Click **"Create Web Service"** → Render will auto-build and deploy.

Your backend URL will be something like: `https://securelab-api.onrender.com`

---

## Step 3: Deploy Frontend on Vercel

### 3a. Create a Vercel account
Go to [vercel.com](https://vercel.com) and sign up with GitHub.

### 3b. Import Project
1. Click **"New Project"**
2. Import your GitHub repo
3. Configure:

| Setting | Value |
|---------|-------|
| **Framework Preset** | `Vite` |
| **Root Directory** | `client` |
| **Build Command** | `npm run build` |
| **Output Directory** | `dist` |

### 3c. Add Environment Variable
In Vercel → **Settings** → **Environment Variables**:

| Key | Value |
|-----|-------|
| `VITE_API_URL` | `https://securelab-api.onrender.com/api` |

> Replace `securelab-api.onrender.com` with your actual Render URL from Step 2d.

### 3d. Deploy
Click **"Deploy"** → Vercel will build the React app and host it.

Your frontend URL will be something like: `https://securelab-pro.vercel.app`

---

## Step 4: Connect Frontend ↔ Backend

After both are deployed, go back to **Render** and update:

| Key | Value |
|-----|-------|
| `CLIENT_URL` | `https://securelab-pro.vercel.app` |

This ensures CORS allows your frontend to talk to the backend.

---

## Step 5: Verify

1. Visit your Vercel URL
2. Create an account (Admin role)
3. Create an organization
4. Create a simulation
5. Open the simulation link
6. Check Analytics for tracked events

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| CORS errors | Make sure `CLIENT_URL` on Render matches your Vercel domain exactly |
| Cookies not working | Ensure `NODE_ENV=production` on Render (enables `secure` + `sameSite: none`) |
| MongoDB connection fails | Check if your Atlas cluster allows connections from `0.0.0.0/0` (Network Access) |
| Render sleeps after inactivity | Free tier sleeps after 15min. First request takes ~30s to wake up |
| Build fails on Vercel | Check that root directory is set to `client` |

---

## MongoDB Atlas: Allow All IPs

For Render's dynamic IPs to connect:
1. Go to [MongoDB Atlas](https://cloud.mongodb.com)
2. **Network Access** → **Add IP Address**
3. Click **"Allow Access from Anywhere"** → Add `0.0.0.0/0`

---

## Optional: Custom Domain

### Vercel
Settings → **Domains** → Add `app.yourdomain.com`

### Render  
Settings → **Custom Domain** → Add `api.yourdomain.com`

Then update `CLIENT_URL` on Render and `VITE_API_URL` on Vercel to use the custom domains.

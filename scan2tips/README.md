# Scan2Tips — Digital Tipping Platform

<p align="center">
  <img src="https://img.shields.io/badge/React-18-61DAFB?logo=react" />
  <img src="https://img.shields.io/badge/TypeScript-5.3-3178C6?logo=typescript" />
  <img src="https://img.shields.io/badge/Node.js-20-339933?logo=node.js" />
  <img src="https://img.shields.io/badge/SQL%20Server-2022-CC2927?logo=microsoft-sql-server" />
  <img src="https://img.shields.io/badge/Stripe-Payments-635BFF?logo=stripe" />
  <img src="https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker" />
</p>

## 🚀 Quick Start

### Option 1: Docker (Recommended)
```bash
# Clone repository
git clone https://github.com/YOUR_USERNAME/scan2tips.git
cd scan2tips

# Start everything
docker-compose up --build

# Access:
# Frontend:  http://localhost:3000
# API:       http://localhost:4000
# SQL:       localhost:1433 (sa / Scan2Tips#2026)
```

### Option 2: Manual Setup
```bash
# Backend
cd backend
cp .env.example .env
npm install
npm run init-db
npm run dev

# Frontend (new terminal)
cd frontend
npm install
npm start
```

## 📁 Project Structure

```
scan2tips/
├── .github/
│   ├── workflows/          # CI/CD pipelines
│   │   ├── ci.yml          # Build & test
│   │   └── deploy.yml      # Deployment
│   ├── ISSUE_TEMPLATE/     # Bug reports & features
│   ├── PULL_REQUEST_TEMPLATE.md
│   ├── CODEOWNERS
│   └── dependabot.yml
├── backend/                # Node.js + Express + TypeScript
│   ├── src/
│   │   ├── db.ts           # SQL Server connection
│   │   ├── stripe.ts       # Stripe configuration
│   │   ├── server.ts       # API entry point
│   │   ├── init-db.ts      # Database initialization
│   │   ├── sql/schema.sql  # Enterprise schema
│   │   └── routes/
│   │       ├── auth.ts
│   │       ├── companies.ts
│   │       ├── workers.ts
│   │       ├── tips.ts
│   │       ├── admin.ts
│   │       ├── stripe.ts   # Stripe payments
│   │       └── simulator.ts # Test payments
│   ├── Dockerfile
│   ├── Dockerfile.prod
│   └── .env.example
├── frontend/               # React 18 + TypeScript
│   ├── src/
│   │   ├── App.tsx
│   │   ├── i18n.ts         # EN/ES translations
│   │   ├── stripeClient.ts # Stripe.js loader
│   │   ├── services/
│   │   │   └── paymentService.ts
│   │   ├── screens/
│   │   │   ├── HomeScreen.tsx
│   │   │   ├── TipFlowScreen.tsx
│   │   │   ├── LoginScreen.tsx
│   │   │   ├── AdminScreen.tsx
│   │   │   └── WorkerScreen.tsx
│   │   ├── components/
│   │   │   ├── ThemeToggle.tsx
│   │   │   └── LanguageSelector.tsx
│   │   ├── styles/
│   │   │   └── animations.css
│   │   └── locales/
│   │       ├── en.json
│   │       └── es.json
│   ├── Dockerfile
│   ├── Dockerfile.prod
│   └── nginx.conf
├── scripts/
│   ├── deploy.sh           # Deploy to any environment
│   ├── setup-github.sh     # Initial GitHub setup
│   └── init-db.sh          # Database initialization
├── docker-compose.yml
├── render.yaml             # Render.com deploy
├── vercel.json             # Vercel deploy
├── netlify.toml            # Netlify deploy
├── railway.toml            # Railway deploy
├── README.md
├── CONTRIBUTING.md
├── SECURITY.md
└── LICENSE
```

## 💳 Payment Modes

### 🧪 Simulator Mode (Default)
- No API keys needed
- No real charges
- Perfect for testing & demos

### 💳 Stripe Live Mode
1. Get keys from [Stripe Dashboard](https://dashboard.stripe.com)
2. Update `backend/.env`:
   ```
   STRIPE_ENABLED=true
   STRIPE_SECRET_KEY=sk_test_...
   STRIPE_PUBLISHABLE_KEY=pk_test_...
   ```
3. Update `frontend/.env`:
   ```
   REACT_APP_STRIPE_ENABLED=true
   REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_test_...
   ```
4. Restart: `docker-compose restart backend frontend`

## 🔐 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Super Admin | `admin@scan2tips.com` | `admin123` |
| Worker | `worker@scan2tips.com` | `worker123` |

## 🌍 Deployment Options

### Render.com
```bash
# Connect GitHub repo to Render
# Uses render.yaml blueprint
```

### Vercel (Frontend)
```bash
npm i -g vercel
vercel --prod
```

### Railway
```bash
npm i -g @railway/cli
railway login
railway up
```

### Netlify
```bash
npm i -g netlify-cli
netlify deploy --prod --dir=frontend/build
```

## 🔧 GitHub Secrets

Add these in **Settings → Secrets and variables → Actions**:

| Secret | Description |
|--------|-------------|
| `REACT_APP_API_URL` | Backend URL (e.g., `https://api.scan2tips.com`) |
| `REACT_APP_STRIPE_ENABLED` | `true` or `false` |
| `REACT_APP_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key |
| `STRIPE_SECRET_KEY` | Stripe secret key |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook secret |
| `DB_SERVER` | SQL Server host |
| `DB_PASSWORD` | SQL Server password |
| `JWT_SECRET` | JWT signing secret |

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test

# E2E tests (coming soon)
npm run cypress
```

## 📚 Documentation

- [CONTRIBUTING.md](CONTRIBUTING.md) — Development workflow
- [SECURITY.md](SECURITY.md) — Security policy
- [API Docs](https://api.scan2tips.com/docs) — Swagger/OpenAPI

## 📄 License

[MIT](LICENSE) © 2026 Scan2Tips Management System LLC

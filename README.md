# HOSTIFY
### Restaurant-Quality Home Hosting in 15 Minutes.

> AI-Powered Luxury Home Entertaining Operating System

---

## What is HOSTIFY?

HOSTIFY is an AI-powered operating system for luxury home entertaining. It helps users:

- Host spontaneous gatherings with restaurant-quality gourmet meals
- Receive AI-powered cooking guidance and real-time workflow orchestration
- Analyze plating with computer vision feedback
- Scan fridge/pantry for instant gourmet meal ideas
- Manage ambiance, music, and event aesthetics intelligently
- Create premium dining experiences that impress guests effortlessly

---

## Architecture

```
hostify/
├── apps/
│   ├── web/          → Next.js 14 cinematic web app
│   └── mobile/       → React Native Expo app
├── packages/
│   ├── types/        → Shared TypeScript domain types
│   └── utils/        → Shared utility functions
└── backend/
    ├── server/       → NestJS REST API
    └── database/     → PostgreSQL schema & migrations
```

---

## Tech Stack

### Web (apps/web)
| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS + Custom CSS |
| Animations | Framer Motion |
| Icons | Lucide React |
| 3D | Three.js / React Three Fiber |
| UI Components | Radix UI primitives |
| State | Zustand |

### Mobile (apps/mobile)
| Layer | Technology |
|-------|-----------|
| Framework | React Native + Expo 51 |
| Navigation | Expo Router |
| Styling | NativeWind |
| Animations | Reanimated 3 |
| Camera | Expo Camera + Image Picker |
| Haptics | Expo Haptics |

### Backend (backend/server)
| Layer | Technology |
|-------|-----------|
| Framework | NestJS |
| Language | TypeScript |
| Database | PostgreSQL + TypeORM |
| Auth | JWT + Passport |
| AI | OpenAI GPT-4o + Vision |
| Payments | Razorpay |
| Docs | Swagger/OpenAPI |

---

## Core Features

### 1. AI Hosting Command Center
The AI concierge takes your event parameters (guests, time, budget, cuisine, appliances) and generates:
- Full gourmet meal plan with recipes
- Step-by-step cooking timeline
- Wine and drink pairings
- Ambiance configuration (lighting, music, table setup)
- Stress-free execution workflow

### 2. Occasion Experience Engine
6+ curated premium hosting occasions with:
- Cinematic hero cards and immersive gradients
- Aesthetic themes and ambiance presets
- AI-adapted meal plans per occasion type

### 3. Gourmet Workflow Engine (Mission Control)
Real-time cooking orchestration:
- Live step-by-step AI guidance
- Intelligent timers with haptic feedback
- Multi-dish synchronization
- Adaptive replanning (e.g., guests arrive early)

### 4. AI Plating Analyzer
Computer vision analysis of plated dishes:
- Scores: Composition, Symmetry, Garnish, Sauce Balance, Restaurant Style
- Specific improvement suggestions
- Restaurant-grade feedback

### 5. Smart Fridge Scanner
Upload fridge/pantry photo:
- AI detects all visible ingredients
- Generates gourmet hosting ideas from available items
- Suggests substitutions and premium combinations

### 6. Ambiance AI System
- Music playlist recommendations
- Lighting mood configuration
- Table setup guidance
- Event atmosphere design

### 7. Social Experience System
- Guest feedback QR codes
- Hosting scores and badges
- Event memory gallery
- Social sharing

### 8. Premium Subscription System
- Free / Premium (₹499/mo) / Elite (₹999/mo)
- Razorpay integration
- Elegant checkout experience

---

## Getting Started

### Prerequisites
- Node.js ≥ 20
- npm ≥ 10
- PostgreSQL (for backend)

### Installation

```bash
# Clone and install all dependencies
npm install

# Copy environment files
cp apps/web/.env.local.example apps/web/.env.local
cp backend/server/.env.example backend/server/.env
```

### Development

```bash
# Run everything (web + backend)
npm run dev

# Run only web
npm run dev:web      # → http://localhost:3000

# Run only backend
npm run dev:backend  # → http://localhost:4000

# Run mobile
cd apps/mobile && npx expo start
```

### Environment Variables

**Web** (`apps/web/.env.local`):
```
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_...
```

**Backend** (`backend/server/.env`):
```
DATABASE_URL=postgresql://...
JWT_SECRET=...
OPENAI_API_KEY=sk-...
RAZORPAY_KEY_ID=rzp_test_...
RAZORPAY_KEY_SECRET=...
```

### Database Setup

```bash
# Run the schema
psql -U postgres -d hostify_db -f backend/database/schema.sql
```

---

## API Documentation

Backend Swagger docs available at: `http://localhost:4000/api/docs`

Key endpoints:
```
POST /api/v1/auth/register       → Register user
POST /api/v1/auth/login          → Login + JWT
GET  /api/v1/occasions           → List occasions
POST /api/v1/events              → Create hosting event (with AI plan)
POST /api/v1/ai/hosting-plan     → Generate AI hosting plan
POST /api/v1/ai/plating-analysis → Analyze plating image
POST /api/v1/ai/ingredient-scan  → Scan fridge image
POST /api/v1/payments/create-order → Create Razorpay order
POST /api/v1/payments/verify       → Verify payment
```

---

## Design System

### Color Palette
```
Brand Gold:    #D4AF37
Gold Light:    #F5D676
Gold Dark:     #A0862B
Onyx:          #0A0A0B  (primary background)
Obsidian:      #111113
Graphite:      #1A1A1E
Purple Accent: #7C3AED
Emerald:       #10B981
```

### Typography
- Display: Inter (bold weights)
- Body: Inter
- Mono: Geist Mono

### Effects
- Glassmorphism with `backdrop-filter: blur(20px)`
- Gold glow: `box-shadow: 0 0 40px rgba(212,175,55,0.4)`
- Gradient text with background-clip
- Framer Motion stagger animations

---

## Deployment

### Web → Vercel
```bash
vercel --prod
```

### Backend → Railway
```bash
railway up
```

### Mobile → EAS Build
```bash
cd apps/mobile
eas build --platform all
```

---

## Roadmap

- [ ] Real OpenAI API integration (replace mock responses)
- [ ] Clerk authentication integration
- [ ] Real-time WebSocket for live workflow sync
- [ ] Three.js 3D hero section
- [ ] Stripe/Razorpay live keys
- [ ] Push notifications (Expo + FCM)
- [ ] Social sharing with AI-generated event reels
- [ ] Voice-controlled workflow guidance
- [ ] AR plating overlay (future)

---

## License

MIT — Built with ❤️ for the HOSTIFY ecosystem.

---

*"From chaotic hosting to luxury effortless entertaining."*

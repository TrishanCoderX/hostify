-- HOSTIFY Database Schema
-- PostgreSQL

-- ─── Extensions ──────────────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- For fuzzy text search

-- ─── Users ───────────────────────────────────────────────────────────────────
CREATE TABLE users (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(255) UNIQUE NOT NULL,
  password      VARCHAR(255) NOT NULL,
  avatar        TEXT,
  subscription  VARCHAR(20) DEFAULT 'free' CHECK (subscription IN ('free', 'premium', 'elite')),
  hosting_score INTEGER DEFAULT 0,
  events_hosted INTEGER DEFAULT 0,
  badges        JSONB DEFAULT '[]',
  preferences   JSONB,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);

-- ─── Hosting Events ───────────────────────────────────────────────────────────
CREATE TABLE hosting_events (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  occasion      VARCHAR(100) NOT NULL,
  guest_count   INTEGER NOT NULL DEFAULT 2,
  scheduled_at  TIMESTAMPTZ,
  duration      INTEGER DEFAULT 0,  -- minutes
  budget        INTEGER DEFAULT 0,  -- INR
  status        VARCHAR(20) DEFAULT 'planning'
                  CHECK (status IN ('planning', 'active', 'completed', 'cancelled')),
  meal_plan     JSONB,
  ambiance      JSONB,
  workflow      JSONB DEFAULT '[]',
  feedback      JSONB DEFAULT '[]',
  score         INTEGER,
  ai_plan       JSONB,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_events_user_id ON hosting_events(user_id);
CREATE INDEX idx_events_status ON hosting_events(status);
CREATE INDEX idx_events_created_at ON hosting_events(created_at DESC);

-- ─── Guest Feedback ───────────────────────────────────────────────────────────
CREATE TABLE guest_feedback (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id        UUID NOT NULL REFERENCES hosting_events(id) ON DELETE CASCADE,
  guest_name      VARCHAR(100),
  food_rating     NUMERIC(3,1) NOT NULL CHECK (food_rating BETWEEN 1 AND 5),
  ambiance_rating NUMERIC(3,1) NOT NULL CHECK (ambiance_rating BETWEEN 1 AND 5),
  hosting_rating  NUMERIC(3,1) NOT NULL CHECK (hosting_rating BETWEEN 1 AND 5),
  overall_rating  NUMERIC(3,1) NOT NULL CHECK (overall_rating BETWEEN 1 AND 5),
  comment         TEXT,
  highlights      JSONB DEFAULT '[]',
  submitted_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_feedback_event_id ON guest_feedback(event_id);

-- ─── Plating Analyses ────────────────────────────────────────────────────────
CREATE TABLE plating_analyses (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id               UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  event_id              UUID REFERENCES hosting_events(id),
  image_url             TEXT NOT NULL,
  presentation_score    INTEGER,
  symmetry_score        INTEGER,
  garnish_score         INTEGER,
  composition_score     INTEGER,
  sauce_score           INTEGER,
  overall_feedback      TEXT,
  improvements          JSONB DEFAULT '[]',
  restaurant_comparison TEXT,
  created_at            TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_plating_user_id ON plating_analyses(user_id);

-- ─── Ingredient Scans ────────────────────────────────────────────────────────
CREATE TABLE ingredient_scans (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id               UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  image_url             TEXT,
  detected_ingredients  JSONB DEFAULT '[]',
  gourmet_combinations  JSONB DEFAULT '[]',
  instant_meal_ideas    JSONB DEFAULT '[]',
  missing_ingredients   JSONB DEFAULT '[]',
  created_at            TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Subscriptions / Payments ────────────────────────────────────────────────
CREATE TABLE subscription_payments (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  razorpay_order  VARCHAR(100) NOT NULL,
  razorpay_payment VARCHAR(100),
  tier            VARCHAR(20) NOT NULL,
  amount          INTEGER NOT NULL,  -- paise
  currency        VARCHAR(5) DEFAULT 'INR',
  status          VARCHAR(20) DEFAULT 'pending'
                    CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
  yearly          BOOLEAN DEFAULT FALSE,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_payments_user_id ON subscription_payments(user_id);

-- ─── Updated At Triggers ──────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_events_updated_at
  BEFORE UPDATE ON hosting_events
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

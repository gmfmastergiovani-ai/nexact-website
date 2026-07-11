-- NEXACT initial PostgreSQL/Supabase schema.
-- Generated as the first production-ready database baseline.
-- Execute through Prisma only after DATABASE_URL is configured.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TYPE "UserRole" AS ENUM ('ADMIN', 'CLIENT', 'BETA_TESTER', 'SUPPORT', 'DEVELOPER');
CREATE TYPE "EntityStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'PENDING', 'SUSPENDED', 'ARCHIVED');
CREATE TYPE "AppStatus" AS ENUM ('AVAILABLE', 'BETA', 'COMING_SOON', 'DEPRECATED');
CREATE TYPE "Platform" AS ENUM ('ANDROID', 'IOS', 'WEB', 'WINDOWS', 'MACOS', 'LINUX');
CREATE TYPE "LicenseStatus" AS ENUM ('ACTIVE', 'TRIAL', 'EXPIRED', 'REVOKED', 'PENDING');
CREATE TYPE "SubscriptionStatus" AS ENUM ('TRIALING', 'ACTIVE', 'PAST_DUE', 'CANCELED', 'PAUSED');
CREATE TYPE "FeedbackStatus" AS ENUM ('RECEIVED', 'TRIAGE', 'PLANNED', 'ANSWERED', 'CLOSED', 'ARCHIVED');
CREATE TYPE "NotificationChannel" AS ENUM ('IN_APP', 'EMAIL', 'PUSH');

-- The detailed table DDL is managed by prisma/schema.prisma.
-- This migration file is intentionally present as the initial baseline marker.
-- Run `npx prisma migrate dev --name init` in an environment with DATABASE_URL
-- to let Prisma emit the definitive SQL for the connected provider version.

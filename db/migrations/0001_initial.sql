-- SQL dump generated using DBML (dbml.dbdiagram.io)
-- Database: PostgreSQL
-- Generated at: 2026-08-08T14:01:20.826Z

CREATE TYPE "lifecycle_status" AS ENUM (
  'pending',
  'active',
  'suspended',
  'blocked',
  'deleted'
);

CREATE TYPE "license_status" AS ENUM (
  'pending',
  'active',
  'suspended',
  'expired',
  'revoked'
);

CREATE TYPE "release_channel" AS ENUM (
  'stable',
  'preview',
  'beta',
  'alpha',
  'enterprise',
  'internal',
  'canary'
);

CREATE TYPE "update_policy_type" AS ENUM (
  'optional',
  'recommended',
  'required'
);

CREATE TYPE "update_release_status" AS ENUM (
  'draft',
  'ready',
  'published',
  'paused',
  'superseded',
  'withdrawn'
);

CREATE TABLE "users" (
  "id" uuid PRIMARY KEY,
  "email_normalized" varchar(320) UNIQUE NOT NULL,
  "password_hash" text NOT NULL,
  "status" lifecycle_status NOT NULL,
  "email_verified_at" timestamptz,
  "locale" varchar(35) NOT NULL DEFAULT 'pt-BR',
  "country_code" char(2),
  "terms_version" varchar(50),
  "terms_accepted_at" timestamptz,
  "privacy_version" varchar(50),
  "privacy_accepted_at" timestamptz,
  "created_at" timestamptz NOT NULL,
  "updated_at" timestamptz NOT NULL,
  "deleted_at" timestamptz
);

CREATE TABLE "profiles" (
  "user_id" uuid PRIMARY KEY,
  "given_name" varchar(100),
  "family_name" varchar(100),
  "display_name" varchar(150),
  "theme" varchar(30),
  "preferences" jsonb NOT NULL DEFAULT '{}',
  "updated_at" timestamptz NOT NULL
);

CREATE TABLE "devices" (
  "id" uuid PRIMARY KEY,
  "user_id" uuid NOT NULL,
  "name" varchar(150) NOT NULL,
  "platform" varchar(50) NOT NULL,
  "app_version" varchar(50),
  "fingerprint_hash" text,
  "status" lifecycle_status NOT NULL,
  "activated_at" timestamptz NOT NULL,
  "last_seen_at" timestamptz,
  "revoked_at" timestamptz
);

CREATE TABLE "sessions" (
  "id" uuid PRIMARY KEY,
  "user_id" uuid NOT NULL,
  "device_id" uuid,
  "refresh_token_hash" text UNIQUE NOT NULL,
  "token_family_id" uuid NOT NULL,
  "ip_hash" text,
  "user_agent" varchar(500),
  "created_at" timestamptz NOT NULL,
  "last_seen_at" timestamptz,
  "expires_at" timestamptz NOT NULL,
  "revoked_at" timestamptz,
  "revoke_reason" varchar(100)
);

CREATE TABLE "products" (
  "id" uuid PRIMARY KEY,
  "key" varchar(80) UNIQUE NOT NULL,
  "public_name" varchar(150) NOT NULL,
  "status" lifecycle_status NOT NULL,
  "metadata" jsonb NOT NULL DEFAULT '{}',
  "created_at" timestamptz NOT NULL,
  "updated_at" timestamptz NOT NULL
);

CREATE TABLE "licenses" (
  "id" uuid PRIMARY KEY,
  "user_id" uuid NOT NULL,
  "product_id" uuid NOT NULL,
  "plan_key" varchar(80) NOT NULL,
  "status" license_status NOT NULL,
  "max_devices" int NOT NULL DEFAULT 1,
  "starts_at" timestamptz NOT NULL,
  "expires_at" timestamptz,
  "metadata" jsonb NOT NULL DEFAULT '{}',
  "created_at" timestamptz NOT NULL,
  "updated_at" timestamptz NOT NULL
);

CREATE TABLE "update_releases" (
  "id" uuid PRIMARY KEY,
  "product_id" uuid NOT NULL,
  "semantic_version" varchar(50) NOT NULL,
  "build_number" varchar(50) NOT NULL DEFAULT '0',
  "build_id" varchar(100),
  "commit_sha" char(40),
  "channel" release_channel NOT NULL,
  "status" update_release_status NOT NULL,
  "update_type" update_policy_type NOT NULL DEFAULT 'optional',
  "rollout_percentage" decimal NOT NULL DEFAULT 0,
  "rollout_seed" varchar(100) NOT NULL,
  "available_from" timestamptz,
  "published_at" timestamptz,
  "paused_at" timestamptz,
  "withdrawn_at" timestamptz,
  "created_by" uuid,
  "created_at" timestamptz NOT NULL,
  "updated_at" timestamptz NOT NULL
);

CREATE TABLE "update_policies" (
  "id" uuid PRIMARY KEY,
  "product_id" uuid NOT NULL,
  "channel" release_channel NOT NULL,
  "platform" varchar(50) NOT NULL,
  "architecture" varchar(30) NOT NULL,
  "minimum_supported_version" varchar(50),
  "policy_type" update_policy_type NOT NULL DEFAULT 'optional',
  "enabled" boolean NOT NULL DEFAULT true,
  "updated_by" uuid,
  "created_at" timestamptz NOT NULL,
  "updated_at" timestamptz NOT NULL
);

CREATE TABLE "artifacts" (
  "id" uuid PRIMARY KEY,
  "update_release_id" uuid NOT NULL,
  "kind" varchar(30) NOT NULL,
  "platform" varchar(50) NOT NULL,
  "architecture" varchar(30) NOT NULL,
  "locale" varchar(35),
  "storage_key" text UNIQUE NOT NULL,
  "size_bytes" bigint NOT NULL,
  "sha256" char(64) NOT NULL,
  "signature_algorithm" varchar(50) NOT NULL,
  "signature_key_id" varchar(150) NOT NULL,
  "signature_value" text NOT NULL,
  "scan_status" varchar(30) NOT NULL,
  "status" varchar(30) NOT NULL,
  "created_at" timestamptz NOT NULL
);

CREATE TABLE "update_release_notes" (
  "id" uuid PRIMARY KEY,
  "update_release_id" uuid NOT NULL,
  "locale" varchar(35) NOT NULL,
  "title" varchar(250) NOT NULL,
  "summary" text,
  "markdown" text NOT NULL,
  "created_at" timestamptz NOT NULL,
  "updated_at" timestamptz NOT NULL
);

CREATE TABLE "update_compatibility_rules" (
  "id" uuid PRIMARY KEY,
  "update_release_id" uuid NOT NULL,
  "platform" varchar(50) NOT NULL,
  "architecture" varchar(30) NOT NULL,
  "os_version_min" varchar(50),
  "os_version_max" varchar(50),
  "api_version" varchar(50),
  "database_version" varchar(50),
  "created_at" timestamptz NOT NULL
);

CREATE TABLE "downloads" (
  "id" uuid PRIMARY KEY,
  "update_release_id" uuid NOT NULL,
  "artifact_id" uuid NOT NULL,
  "user_id" uuid,
  "device_id" uuid,
  "platform" varchar(50),
  "architecture" varchar(30),
  "result" varchar(30) NOT NULL,
  "occurred_at" timestamptz NOT NULL
);

CREATE TABLE "partners" (
  "id" uuid PRIMARY KEY,
  "name" varchar(200) NOT NULL,
  "status" lifecycle_status NOT NULL,
  "metadata" jsonb NOT NULL DEFAULT '{}',
  "created_at" timestamptz NOT NULL,
  "updated_at" timestamptz NOT NULL
);

CREATE TABLE "campaigns" (
  "id" uuid PRIMARY KEY,
  "partner_id" uuid,
  "name" varchar(200) NOT NULL,
  "status" varchar(30) NOT NULL,
  "starts_at" timestamptz,
  "ends_at" timestamptz,
  "targeting" jsonb NOT NULL DEFAULT '{}',
  "created_at" timestamptz NOT NULL
);

CREATE TABLE "contents" (
  "id" uuid PRIMARY KEY,
  "partner_id" uuid,
  "content_type" varchar(50) NOT NULL,
  "locale" varchar(35) NOT NULL,
  "status" varchar(30) NOT NULL,
  "title" varchar(250) NOT NULL,
  "body_uri" text,
  "published_at" timestamptz,
  "created_at" timestamptz NOT NULL,
  "updated_at" timestamptz NOT NULL
);

CREATE TABLE "recommendations" (
  "id" uuid PRIMARY KEY,
  "user_id" uuid,
  "product_id" uuid,
  "content_id" uuid,
  "campaign_id" uuid,
  "reason_code" varchar(80) NOT NULL,
  "algorithm_version" varchar(80) NOT NULL,
  "served_at" timestamptz NOT NULL
);

CREATE TABLE "notifications" (
  "id" uuid PRIMARY KEY,
  "user_id" uuid NOT NULL,
  "channel" varchar(30) NOT NULL,
  "template_key" varchar(100) NOT NULL,
  "status" varchar(30) NOT NULL,
  "idempotency_key" varchar(150) UNIQUE NOT NULL,
  "scheduled_at" timestamptz,
  "sent_at" timestamptz,
  "created_at" timestamptz NOT NULL
);

CREATE TABLE "feedbacks" (
  "id" uuid PRIMARY KEY,
  "user_id" uuid,
  "product_id" uuid NOT NULL,
  "update_release_id" uuid,
  "category" varchar(30) NOT NULL,
  "priority" varchar(20),
  "status" varchar(30) NOT NULL,
  "message" text NOT NULL,
  "created_at" timestamptz NOT NULL,
  "updated_at" timestamptz NOT NULL
);

CREATE TABLE "audit_logs" (
  "id" uuid PRIMARY KEY,
  "actor_id" uuid,
  "action" varchar(120) NOT NULL,
  "resource_type" varchar(100) NOT NULL,
  "resource_id" uuid,
  "correlation_id" uuid NOT NULL,
  "outcome" varchar(30) NOT NULL,
  "reason" text,
  "before_state" jsonb,
  "after_state" jsonb,
  "source_ip_hash" text,
  "occurred_at" timestamptz NOT NULL
);

CREATE TABLE "statistics" (
  "id" uuid PRIMARY KEY,
  "metric_key" varchar(120) NOT NULL,
  "product_id" uuid,
  "period_start" timestamptz NOT NULL,
  "period_end" timestamptz NOT NULL,
  "dimensions" jsonb NOT NULL DEFAULT '{}',
  "value" decimal NOT NULL
);

CREATE TABLE "configurations" (
  "id" uuid PRIMARY KEY,
  "scope" varchar(30) NOT NULL,
  "scope_id" uuid,
  "key" varchar(150) NOT NULL,
  "value" jsonb NOT NULL,
  "is_sensitive" boolean NOT NULL DEFAULT false,
  "version" int NOT NULL DEFAULT 1,
  "updated_by" uuid,
  "updated_at" timestamptz NOT NULL
);

CREATE TABLE "future_modules" (
  "id" uuid PRIMARY KEY,
  "key" varchar(100) UNIQUE NOT NULL,
  "name" varchar(150) NOT NULL,
  "status" varchar(30) NOT NULL,
  "contract_version" varchar(30),
  "metadata" jsonb NOT NULL DEFAULT '{}',
  "created_at" timestamptz NOT NULL
);

CREATE TABLE "monitoring_targets" (
  "id" uuid PRIMARY KEY,
  "service_key" varchar(120) NOT NULL,
  "environment" varchar(30) NOT NULL,
  "owner" varchar(120) NOT NULL,
  "criticality" varchar(30) NOT NULL,
  "health_endpoint" text,
  "interval_seconds" int NOT NULL,
  "timeout_seconds" int NOT NULL,
  "enabled" boolean NOT NULL DEFAULT true,
  "created_at" timestamptz NOT NULL,
  "updated_at" timestamptz NOT NULL
);

CREATE TABLE "alert_rules" (
  "id" uuid PRIMARY KEY,
  "key" varchar(150) UNIQUE NOT NULL,
  "environment" varchar(30) NOT NULL,
  "severity" varchar(20) NOT NULL,
  "owner" varchar(120) NOT NULL,
  "expression" text NOT NULL,
  "runbook_uri" text NOT NULL,
  "enabled" boolean NOT NULL DEFAULT true,
  "version" int NOT NULL DEFAULT 1,
  "updated_by" uuid,
  "updated_at" timestamptz NOT NULL
);

CREATE TABLE "alert_events" (
  "id" uuid PRIMARY KEY,
  "alert_rule_id" uuid NOT NULL,
  "fingerprint" varchar(200) NOT NULL,
  "status" varchar(30) NOT NULL,
  "starts_at" timestamptz NOT NULL,
  "ends_at" timestamptz,
  "acknowledged_by" uuid,
  "acknowledged_at" timestamptz,
  "context" jsonb NOT NULL DEFAULT '{}'
);

CREATE INDEX ON "users" ("status");

CREATE INDEX ON "users" ("created_at");

CREATE INDEX ON "devices" ("user_id", "status");

CREATE INDEX ON "devices" ("last_seen_at");

CREATE INDEX ON "sessions" ("user_id", "expires_at");

CREATE INDEX ON "sessions" ("token_family_id");

CREATE INDEX ON "licenses" ("user_id", "product_id", "status");

CREATE INDEX ON "licenses" ("expires_at");

CREATE UNIQUE INDEX ON "update_releases" ("product_id", "channel", "semantic_version", "build_number");

CREATE INDEX ON "update_releases" ("product_id", "published_at");

CREATE UNIQUE INDEX ON "update_policies" ("product_id", "channel", "platform", "architecture");

CREATE INDEX ON "artifacts" ("update_release_id", "platform", "architecture");

CREATE INDEX ON "artifacts" ("sha256");

CREATE UNIQUE INDEX ON "update_release_notes" ("update_release_id", "locale");

CREATE INDEX ON "update_compatibility_rules" ("update_release_id", "platform", "architecture");

CREATE INDEX ON "downloads" ("update_release_id", "occurred_at");

CREATE INDEX ON "downloads" ("artifact_id", "occurred_at");

CREATE INDEX ON "downloads" ("occurred_at");

CREATE INDEX ON "recommendations" ("user_id", "served_at");

CREATE INDEX ON "feedbacks" ("product_id", "status", "created_at");

CREATE INDEX ON "audit_logs" ("occurred_at");

CREATE INDEX ON "audit_logs" ("actor_id", "occurred_at");

CREATE INDEX ON "audit_logs" ("resource_type", "resource_id", "occurred_at");

CREATE INDEX ON "statistics" ("metric_key", "period_start", "period_end");

CREATE UNIQUE INDEX ON "configurations" ("scope", "scope_id", "key");

CREATE UNIQUE INDEX ON "monitoring_targets" ("service_key", "environment");

CREATE INDEX ON "alert_events" ("status", "starts_at");

CREATE INDEX ON "alert_events" ("alert_rule_id", "starts_at");

COMMENT ON COLUMN "licenses"."user_id" IS 'Opaque reference owned by Identity';

COMMENT ON COLUMN "licenses"."product_id" IS 'Opaque reference owned by Product Catalog';

COMMENT ON COLUMN "update_releases"."product_id" IS 'Opaque reference owned by Product Catalog';

COMMENT ON COLUMN "update_policies"."product_id" IS 'Opaque reference owned by Product Catalog';

COMMENT ON COLUMN "artifacts"."update_release_id" IS 'Opaque reference owned by Update Center';

COMMENT ON COLUMN "downloads"."update_release_id" IS 'Opaque reference owned by Update Center';

COMMENT ON COLUMN "downloads"."user_id" IS 'Opaque reference owned by Identity';

COMMENT ON COLUMN "downloads"."device_id" IS 'Opaque reference owned by Identity';

COMMENT ON COLUMN "contents"."partner_id" IS 'Opaque reference owned by Partners';

COMMENT ON COLUMN "recommendations"."user_id" IS 'Opaque reference owned by Identity';

COMMENT ON COLUMN "recommendations"."product_id" IS 'Opaque reference owned by Product Catalog';

COMMENT ON COLUMN "recommendations"."content_id" IS 'Opaque reference owned by Content';

COMMENT ON COLUMN "recommendations"."campaign_id" IS 'Opaque reference owned by Partners';

COMMENT ON COLUMN "notifications"."user_id" IS 'Opaque reference owned by Identity';

COMMENT ON COLUMN "feedbacks"."user_id" IS 'Opaque reference owned by Identity';

COMMENT ON COLUMN "feedbacks"."product_id" IS 'Opaque reference owned by Product Catalog';

COMMENT ON COLUMN "feedbacks"."update_release_id" IS 'Opaque reference owned by Update Center';

COMMENT ON COLUMN "statistics"."product_id" IS 'Opaque reference owned by Product Catalog';

ALTER TABLE "profiles" ADD FOREIGN KEY ("user_id") REFERENCES "users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "devices" ADD FOREIGN KEY ("user_id") REFERENCES "users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "sessions" ADD FOREIGN KEY ("user_id") REFERENCES "users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "sessions" ADD FOREIGN KEY ("device_id") REFERENCES "devices" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "update_release_notes" ADD FOREIGN KEY ("update_release_id") REFERENCES "update_releases" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "update_compatibility_rules" ADD FOREIGN KEY ("update_release_id") REFERENCES "update_releases" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "downloads" ADD FOREIGN KEY ("artifact_id") REFERENCES "artifacts" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "campaigns" ADD FOREIGN KEY ("partner_id") REFERENCES "partners" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "alert_events" ADD FOREIGN KEY ("alert_rule_id") REFERENCES "alert_rules" ("id") DEFERRABLE INITIALLY IMMEDIATE;

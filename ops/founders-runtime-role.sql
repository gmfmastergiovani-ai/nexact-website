-- Apply with migration/admin identity after schema 0005. No login/password is created.
-- Grant this capability to a separate non-owner login through the platform secret/IAM process.
BEGIN;
DO $$ BEGIN
 IF NOT EXISTS(SELECT 1 FROM pg_roles WHERE rolname='nexact_founders_runtime') THEN
  CREATE ROLE nexact_founders_runtime NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;
 END IF;
 IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname='nexact_founders_runtime' AND
  (rolsuper OR rolcreatedb OR rolcreaterole OR rolreplication OR rolbypassrls OR rolcanlogin)) THEN
  RAISE EXCEPTION 'Unsafe existing runtime capability role';
 END IF;
END $$;
GRANT USAGE ON SCHEMA public TO nexact_founders_runtime;
GRANT SELECT ON schema_migrations, products TO nexact_founders_runtime;
GRANT SELECT,INSERT,UPDATE ON users,profiles,sessions TO nexact_founders_runtime;
GRANT SELECT,INSERT,UPDATE,DELETE ON auth_login_attempts,idempotency_records TO nexact_founders_runtime;
GRANT SELECT,INSERT ON feedbacks,audit_logs TO nexact_founders_runtime;
GRANT SELECT,UPDATE ON founder_generations TO nexact_founders_runtime;
GRANT SELECT,INSERT,UPDATE ON founder_applications,founder_capacity_holds,founder_memberships,
 founder_numbers,founder_pending_actions,founder_outbox TO nexact_founders_runtime;
GRANT SELECT,INSERT ON founder_identity_links,founder_idempotency_records TO nexact_founders_runtime;
-- No CREATE, TRUNCATE, DDL, audit UPDATE/DELETE or historical DELETE granted.
-- Effective inherited/PUBLIC privileges must also pass the preflight; this file never revokes other workloads.
COMMIT;

-- Founder MVP: no members seeded. Applied through the checksum migration runner.
CREATE TABLE founder_generations (
 id text PRIMARY KEY CHECK (id='FOUNDING_100'),
 capacity integer NOT NULL DEFAULT 100 CHECK (capacity=100),
 last_ordinal integer NOT NULL DEFAULT 0 CHECK (last_ordinal BETWEEN 0 AND 100),
 state text NOT NULL DEFAULT 'OPEN' CHECK (state IN ('OPEN','PAUSED','CLOSED')),
 applications_enabled boolean NOT NULL DEFAULT false,
 admissions_enabled boolean NOT NULL DEFAULT false,
 version integer NOT NULL DEFAULT 0
);
INSERT INTO founder_generations(id) VALUES ('FOUNDING_100');
CREATE TABLE founder_applications (
 id uuid PRIMARY KEY, generation_id text NOT NULL REFERENCES founder_generations(id),
 person_id uuid NOT NULL, auth_subject uuid NOT NULL,
 state text NOT NULL CHECK(state IN ('SUBMITTED','ELIGIBLE','NOT_ELIGIBLE','REVIEW_REQUIRED','ADMITTED')),
 policy_version text, requirements_satisfied boolean NOT NULL DEFAULT false,
 ready_for_admission_at timestamptz, created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 version integer NOT NULL DEFAULT 0,
 UNIQUE(generation_id,person_id), UNIQUE(id,generation_id,person_id),
 CHECK(ready_for_admission_at IS NULL OR (requirements_satisfied AND state IN ('ELIGIBLE','ADMITTED')))
);
CREATE INDEX founder_ready_queue ON founder_applications(generation_id,ready_for_admission_at,id);
CREATE TABLE founder_capacity_holds (
 id uuid PRIMARY KEY, generation_id text NOT NULL, person_id uuid NOT NULL, application_id uuid NOT NULL,
 state text NOT NULL CHECK(state IN ('ACTIVE','EXPIRED','CONSUMED','RELEASED','CANCELLED')),
 created_at timestamptz NOT NULL DEFAULT clock_timestamp(), expires_at timestamptz NOT NULL,
 renewal_count integer NOT NULL DEFAULT 0 CHECK(renewal_count BETWEEN 0 AND 1),
 version integer NOT NULL DEFAULT 0,
 FOREIGN KEY(application_id,generation_id,person_id) REFERENCES founder_applications(id,generation_id,person_id),
 UNIQUE(id,generation_id,person_id),
 CHECK(expires_at>created_at AND expires_at<=created_at+interval '72 hours'),
 CHECK((renewal_count=0 AND expires_at=created_at+interval '48 hours') OR
       (renewal_count=1 AND expires_at>created_at+interval '48 hours'))
);
CREATE UNIQUE INDEX founder_one_active_hold ON founder_capacity_holds(generation_id,person_id) WHERE state='ACTIVE';
CREATE TABLE founder_memberships (
 id uuid PRIMARY KEY, generation_id text NOT NULL REFERENCES founder_generations(id), person_id uuid NOT NULL,
 application_id uuid NOT NULL UNIQUE, hold_id uuid NOT NULL UNIQUE, number_id uuid NOT NULL UNIQUE,
 state text NOT NULL CHECK(state IN ('ACTIVE','SUSPENDED','CLOSED')),
 founder_since timestamptz NOT NULL, version integer NOT NULL DEFAULT 0,
 UNIQUE(generation_id,person_id), UNIQUE(id,generation_id,person_id),
 FOREIGN KEY(application_id,generation_id,person_id) REFERENCES founder_applications(id,generation_id,person_id),
 FOREIGN KEY(hold_id,generation_id,person_id) REFERENCES founder_capacity_holds(id,generation_id,person_id)
);
CREATE TABLE founder_numbers (
 id uuid PRIMARY KEY, generation_id text NOT NULL REFERENCES founder_generations(id),
 ordinal integer NOT NULL CHECK(ordinal BETWEEN 1 AND 100),
 membership_id uuid NOT NULL UNIQUE, original_person_id uuid NOT NULL,
 state text NOT NULL CHECK(state IN ('ASSIGNED','RETIRED')),
 UNIQUE(generation_id,ordinal), UNIQUE(generation_id,original_person_id),
 FOREIGN KEY(membership_id,generation_id,original_person_id)
 REFERENCES founder_memberships(id,generation_id,person_id) DEFERRABLE INITIALLY DEFERRED
);
ALTER TABLE founder_memberships ADD FOREIGN KEY(number_id) REFERENCES founder_numbers(id) DEFERRABLE INITIALLY DEFERRED;
CREATE TABLE founder_identity_links (
 membership_id uuid PRIMARY KEY, generation_id text NOT NULL, person_id uuid NOT NULL,
 auth_subject uuid NOT NULL, verification_ref text NOT NULL,
 FOREIGN KEY(membership_id,generation_id,person_id) REFERENCES founder_memberships(id,generation_id,person_id)
);
CREATE TABLE founder_idempotency_records (
 generation_id text NOT NULL REFERENCES founder_generations(id), operation text NOT NULL,
 subject uuid NOT NULL, key text NOT NULL CHECK(length(key) BETWEEN 1 AND 150),
 fingerprint text NOT NULL, status text NOT NULL CHECK(status='SUCCEEDED'),
 result jsonb NOT NULL, created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 PRIMARY KEY(generation_id,operation,subject,key)
);
CREATE TABLE founder_pending_actions (
 id uuid PRIMARY KEY, generation_id text NOT NULL REFERENCES founder_generations(id),
 membership_id uuid NOT NULL REFERENCES founder_memberships(id),
 action text NOT NULL CHECK(action IN ('SUSPEND','RESTORE','CLOSE')),
 target_version integer NOT NULL, requester uuid NOT NULL, reason text NOT NULL,
 state text NOT NULL DEFAULT 'REQUESTED' CHECK(state IN ('REQUESTED','EXECUTED')),
 approver uuid, created_at timestamptz NOT NULL DEFAULT clock_timestamp(), executed_at timestamptz,
 CHECK(approver IS NULL OR approver<>requester)
);
CREATE TABLE founder_outbox (
 event_id uuid PRIMARY KEY REFERENCES audit_logs(id), generation_id text NOT NULL REFERENCES founder_generations(id),
 event_type text NOT NULL, aggregate_id uuid NOT NULL, aggregate_version integer NOT NULL,
 payload jsonb NOT NULL, state text NOT NULL DEFAULT 'PENDING' CHECK(state IN ('PENDING','PROCESSING','DELIVERED','DEAD')),
 attempts integer NOT NULL DEFAULT 0, lease_token uuid, lease_until timestamptz,
 next_attempt_at timestamptz NOT NULL DEFAULT clock_timestamp(), delivered_at timestamptz
);

-- Guard every core writer with the same generation lock; API roles cannot use terminal edits.
CREATE FUNCTION founder_guard() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE gid text;
BEGIN
 gid:=CASE WHEN TG_OP='DELETE' THEN OLD.generation_id ELSE NEW.generation_id END;
 PERFORM 1 FROM founder_generations WHERE id=gid FOR UPDATE;
 IF TG_OP='DELETE' THEN RAISE EXCEPTION 'FOUNDER_HISTORY_DELETE_DENIED'; END IF;
 IF TG_OP='UPDATE' THEN
  IF NEW.generation_id<>OLD.generation_id THEN RAISE EXCEPTION 'GENERATION_IMMUTABLE'; END IF;
  IF TG_TABLE_NAME='founder_numbers' THEN
   IF NEW.id<>OLD.id OR NEW.ordinal<>OLD.ordinal OR NEW.membership_id<>OLD.membership_id OR
      NEW.original_person_id<>OLD.original_person_id OR OLD.state='RETIRED'
   THEN RAISE EXCEPTION 'NUMBER_IMMUTABLE'; END IF;
  ELSIF TG_TABLE_NAME='founder_memberships' THEN
   IF NEW.id<>OLD.id OR NEW.person_id<>OLD.person_id OR NEW.number_id<>OLD.number_id OR
      NEW.application_id<>OLD.application_id OR NEW.hold_id<>OLD.hold_id OR NEW.founder_since<>OLD.founder_since OR
      OLD.state='CLOSED'
   THEN RAISE EXCEPTION 'MEMBERSHIP_IMMUTABLE'; END IF;
  ELSIF TG_TABLE_NAME='founder_capacity_holds' THEN
   IF NEW.id<>OLD.id OR NEW.person_id<>OLD.person_id OR NEW.application_id<>OLD.application_id OR
      NEW.created_at<>OLD.created_at OR OLD.state<>'ACTIVE'
   THEN RAISE EXCEPTION 'HOLD_TERMINAL'; END IF;
   IF NEW.expires_at<>OLD.expires_at AND (OLD.renewal_count<>0 OR NEW.renewal_count<>1 OR
      OLD.expires_at<=clock_timestamp() OR NEW.expires_at<=OLD.expires_at OR NEW.state<>'ACTIVE')
   THEN RAISE EXCEPTION 'HOLD_EXTENSION_INVALID'; END IF;
   IF NEW.expires_at=OLD.expires_at AND NEW.renewal_count<>OLD.renewal_count THEN RAISE EXCEPTION 'HOLD_EXTENSION_INVALID'; END IF;
   IF NEW.state='CONSUMED' AND OLD.expires_at<=clock_timestamp() THEN RAISE EXCEPTION 'HOLD_EXPIRED'; END IF;
  ELSIF TG_TABLE_NAME='founder_applications' THEN
   IF NEW.id<>OLD.id OR NEW.person_id<>OLD.person_id OR NEW.auth_subject<>OLD.auth_subject OR OLD.state='ADMITTED'
   THEN RAISE EXCEPTION 'APPLICATION_IMMUTABLE'; END IF;
  ELSIF TG_TABLE_NAME='founder_identity_links' THEN
   RAISE EXCEPTION 'IDENTITY_LINK_IMMUTABLE_MVP';
  END IF;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER founder_number_guard BEFORE INSERT OR UPDATE OR DELETE ON founder_numbers FOR EACH ROW EXECUTE FUNCTION founder_guard();
CREATE TRIGGER founder_membership_guard BEFORE INSERT OR UPDATE OR DELETE ON founder_memberships FOR EACH ROW EXECUTE FUNCTION founder_guard();
CREATE TRIGGER founder_hold_guard BEFORE INSERT OR UPDATE OR DELETE ON founder_capacity_holds FOR EACH ROW EXECUTE FUNCTION founder_guard();
CREATE TRIGGER founder_application_guard BEFORE INSERT OR UPDATE OR DELETE ON founder_applications FOR EACH ROW EXECUTE FUNCTION founder_guard();
CREATE TRIGGER founder_link_guard BEFORE INSERT OR UPDATE OR DELETE ON founder_identity_links FOR EACH ROW EXECUTE FUNCTION founder_guard();
CREATE FUNCTION founder_generation_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_OP='DELETE' THEN RAISE EXCEPTION 'GENERATION_DELETE_DENIED'; END IF;
 IF NEW.id<>OLD.id OR NEW.capacity<>OLD.capacity OR NEW.last_ordinal<OLD.last_ordinal OR
    (OLD.state='CLOSED' AND NEW.state<>'CLOSED')
 THEN RAISE EXCEPTION 'GENERATION_IMMUTABLE'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER founder_generation_guard BEFORE UPDATE OR DELETE ON founder_generations FOR EACH ROW EXECUTE FUNCTION founder_generation_guard();

CREATE FUNCTION founder_integrity() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE a integer; h integer; hi integer; g founder_generations%ROWTYPE;
BEGIN
 SELECT * INTO g FROM founder_generations WHERE id='FOUNDING_100';
 SELECT count(*),coalesce(max(ordinal),0) INTO a,hi FROM founder_numbers WHERE generation_id=g.id;
 SELECT count(*) INTO h FROM founder_capacity_holds WHERE generation_id=g.id AND state='ACTIVE' AND expires_at>clock_timestamp();
 IF a<>g.last_ordinal OR hi<>a OR a+h>100 OR (a=100 AND g.state<>'CLOSED')
 THEN RAISE EXCEPTION 'CAPACITY_INTEGRITY'; END IF;
 IF EXISTS(SELECT 1 FROM founder_memberships m
 LEFT JOIN founder_numbers n ON n.id=m.number_id
 LEFT JOIN founder_identity_links l ON l.membership_id=m.id
 JOIN founder_capacity_holds h ON h.id=m.hold_id
 JOIN founder_applications p ON p.id=m.application_id
 WHERE n.membership_id IS DISTINCT FROM m.id OR l.membership_id IS NULL OR h.state<>'CONSUMED' OR p.state<>'ADMITTED'
 OR ((m.state='CLOSED')<>(n.state='RETIRED'))
 OR NOT EXISTS(SELECT 1 FROM audit_logs e WHERE e.resource_id=m.id AND e.action='founders.admitted'))
 THEN RAISE EXCEPTION 'MEMBERSHIP_INTEGRITY'; END IF;
 IF EXISTS(SELECT 1 FROM founder_capacity_holds h WHERE h.state='CONSUMED' AND NOT EXISTS(SELECT 1 FROM founder_memberships m WHERE m.hold_id=h.id))
 OR EXISTS(SELECT 1 FROM founder_applications p WHERE p.state='ADMITTED' AND NOT EXISTS(SELECT 1 FROM founder_memberships m WHERE m.application_id=p.id))
 THEN RAISE EXCEPTION 'ADMISSION_INTEGRITY'; END IF;
 RETURN NULL;
END $$;
CREATE CONSTRAINT TRIGGER founder_check_generation AFTER INSERT OR UPDATE ON founder_generations DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION founder_integrity();
CREATE CONSTRAINT TRIGGER founder_check_numbers AFTER INSERT OR UPDATE ON founder_numbers DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION founder_integrity();
CREATE CONSTRAINT TRIGGER founder_check_memberships AFTER INSERT OR UPDATE ON founder_memberships DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION founder_integrity();
CREATE CONSTRAINT TRIGGER founder_check_holds AFTER INSERT OR UPDATE ON founder_capacity_holds DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION founder_integrity();
CREATE CONSTRAINT TRIGGER founder_check_applications AFTER INSERT OR UPDATE ON founder_applications DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION founder_integrity();
CREATE FUNCTION founder_audit_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF OLD.action LIKE 'founders.%' THEN RAISE EXCEPTION 'FOUNDER_AUDIT_APPEND_ONLY'; END IF;
 RETURN CASE WHEN TG_OP='DELETE' THEN OLD ELSE NEW END;
END $$;
CREATE TRIGGER founder_audit_guard BEFORE UPDATE OR DELETE ON audit_logs FOR EACH ROW EXECUTE FUNCTION founder_audit_guard();

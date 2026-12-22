CREATE TABLE offers (
        id              bigserial PRIMARY KEY,
        slot_id         bigint NOT NULL REFERENCES slots(id),
        patient_id     text NOT NULL,
        waitlist_id bigint NOT NULL REFERENCES waitlist(id),
        "order"           smallint NOT NULL CHECK ("order" >= 1),
        reason          text NOT NULL,
        response       text NOT NULL DEFAULT 'pending'
                        CHECK (response IN ('pending','accepted','rejected','no_answer')),
        offered_at     timestamp NOT NULL,
        offered_by    text NOT NULL REFERENCES users(id),
        answered_at   timestamp,
        answered_by  text REFERENCES users(id),
        UNIQUE (slot_id, patient_id),
        UNIQUE (slot_id, "order"),
        CHECK ((response = 'pending') = (answered_at IS NULL))
      );

CREATE UNIQUE INDEX offers_pending_by_slot ON offers (slot_id) WHERE response = 'pending';

CREATE INDEX offered_offers_in_idx ON offers (offered_at);

CREATE FUNCTION offers_protect_history() RETURNS trigger AS $$
      BEGIN
        IF TG_OP IN ('DELETE', 'TRUNCATE') THEN
          RAISE EXCEPTION 'Offers cannot be deleted (R5)' USING ERRCODE = 'integrity_constraint_violation';
        END IF;
        IF OLD.response <> 'pending' THEN
          RAISE EXCEPTION 'Offer % already has a response and cannot be modified', OLD.id
            USING ERRCODE = 'integrity_constraint_violation';
        END IF;
        IF NEW.slot_id <> OLD.slot_id OR NEW.patient_id <> OLD.patient_id OR NEW.waitlist_id <> OLD.waitlist_id
           OR NEW."order" <> OLD."order" OR NEW.reason <> OLD.reason OR NEW.offered_at <> OLD.offered_at
           OR NEW.offered_by <> OLD.offered_by THEN
          RAISE EXCEPTION 'Only the response of offer % can be recorded', OLD.id
            USING ERRCODE = 'integrity_constraint_violation';
        END IF;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;

CREATE TRIGGER offers_protect_history BEFORE UPDATE OR DELETE ON offers
        FOR EACH ROW EXECUTE FUNCTION offers_protect_history();

CREATE TRIGGER offers_no_truncate BEFORE TRUNCATE ON offers
        FOR EACH STATEMENT EXECUTE FUNCTION offers_protect_history();

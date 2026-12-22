CREATE TABLE roles_new (
        id_role smallint PRIMARY KEY,
        name    text NOT NULL UNIQUE
      );

INSERT INTO roles_new (id_role, name) VALUES (1, 'secretary'), (2, 'manager');

ALTER TABLE users ADD COLUMN id_role smallint;

UPDATE users SET id_role = CASE role_code WHEN 'secretary' THEN 1 WHEN 'manager' THEN 2 END;

ALTER TABLE users DROP COLUMN role_code;

DROP TABLE roles;

ALTER TABLE roles_new RENAME TO roles;

ALTER INDEX roles_new_pkey RENAME TO roles_pkey;

ALTER INDEX roles_new_name_key RENAME TO roles_name_key;

ALTER TABLE users ALTER COLUMN id_role SET NOT NULL;

ALTER TABLE users ADD CONSTRAINT users_id_role_fkey FOREIGN KEY (id_role) REFERENCES roles(id_role);

ALTER TABLE regions RENAME COLUMN code TO id_region;
ALTER TABLE communes RENAME COLUMN code TO id_commune;
ALTER TABLE specialties RENAME COLUMN code TO id_specialty;
ALTER TABLE clinic_consultations RENAME COLUMN code TO id_clinic_consultation;
ALTER TABLE identifier_types RENAME COLUMN code TO id_identifier_type;

ALTER TABLE centers RENAME COLUMN id TO id_center;
ALTER TABLE centers RENAME COLUMN region_code TO id_region;
ALTER TABLE centers RENAME COLUMN commune_code TO id_commune;

ALTER TABLE users RENAME COLUMN id TO id_user;
ALTER TABLE users RENAME COLUMN center_id TO id_center;

ALTER TABLE professionals RENAME COLUMN id TO id_professional;
ALTER TABLE professionals RENAME COLUMN center_id TO id_center;
ALTER TABLE professionals RENAME COLUMN specialty_code TO id_specialty;

ALTER TABLE appointments RENAME COLUMN id TO id_appointment;
ALTER TABLE appointments RENAME COLUMN center_id TO id_center;
ALTER TABLE appointments RENAME COLUMN professional_id TO id_professional;
ALTER TABLE appointments RENAME COLUMN specialty_code TO id_specialty;
ALTER TABLE appointments RENAME COLUMN consultation_type_code TO id_clinic_consultation;
ALTER TABLE appointments RENAME COLUMN identifier_type TO id_identifier_type;

ALTER TABLE attendance_history RENAME COLUMN id TO id_attendance_history;

ALTER TABLE appointment_transitions RENAME COLUMN id TO id_appointment_transition;
ALTER TABLE appointment_transitions RENAME COLUMN appointment_id TO id_appointment;
ALTER TABLE appointment_transitions RENAME COLUMN user_id TO id_user;

ALTER TABLE slots RENAME COLUMN id TO id_slot;
ALTER TABLE slots RENAME COLUMN appointment_id TO id_appointment;
ALTER TABLE slots RENAME COLUMN center_id TO id_center;
ALTER TABLE slots RENAME COLUMN professional_id TO id_professional;
ALTER TABLE slots RENAME COLUMN specialty_code TO id_specialty;
ALTER TABLE slots RENAME COLUMN released_by TO id_user_released_by;
ALTER TABLE slots RENAME COLUMN recovered_appointment_id TO id_appointment_recovered;

ALTER TABLE waitlist RENAME COLUMN id TO id_waitlist;
ALTER TABLE waitlist RENAME COLUMN identifier_type TO id_identifier_type;
ALTER TABLE waitlist RENAME COLUMN specialty_code TO id_specialty;
ALTER TABLE waitlist RENAME COLUMN center_id TO id_center;

ALTER TABLE offers RENAME COLUMN id TO id_offer;
ALTER TABLE offers RENAME COLUMN slot_id TO id_slot;
ALTER TABLE offers RENAME COLUMN waitlist_id TO id_waitlist;
ALTER TABLE offers RENAME COLUMN offered_by TO id_user_offered_by;
ALTER TABLE offers RENAME COLUMN answered_by TO id_user_answered_by;

CREATE OR REPLACE FUNCTION offers_protect_history() RETURNS trigger AS $$
      BEGIN
        IF TG_OP IN ('DELETE', 'TRUNCATE') THEN
          RAISE EXCEPTION 'Offers cannot be deleted (R5)' USING ERRCODE = 'integrity_constraint_violation';
        END IF;
        IF OLD.response <> 'pending' THEN
          RAISE EXCEPTION 'Offer % already has a response and cannot be modified', OLD.id_offer
            USING ERRCODE = 'integrity_constraint_violation';
        END IF;
        IF NEW.id_slot <> OLD.id_slot OR NEW.patient_id <> OLD.patient_id OR NEW.id_waitlist <> OLD.id_waitlist
           OR NEW."order" <> OLD."order" OR NEW.reason <> OLD.reason OR NEW.offered_at <> OLD.offered_at
           OR NEW.id_user_offered_by <> OLD.id_user_offered_by THEN
          RAISE EXCEPTION 'Only the response of offer % can be recorded', OLD.id_offer
            USING ERRCODE = 'integrity_constraint_violation';
        END IF;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;

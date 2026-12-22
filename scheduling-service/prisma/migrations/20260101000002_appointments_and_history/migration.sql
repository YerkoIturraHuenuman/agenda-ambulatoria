CREATE SEQUENCE appointments_seq START 1000;

CREATE TABLE appointments (
        id                  text PRIMARY KEY DEFAULT ('CIT-' || lpad(nextval('appointments_seq')::text, 4, '0')),
        center_id           text NOT NULL REFERENCES centers(id),
        professional_id      text NOT NULL REFERENCES professionals(id),
        room                 text NOT NULL,
        specialty_code smallint NOT NULL REFERENCES specialties(code),
        consultation_type_code smallint NOT NULL REFERENCES clinic_consultations(code),
        patient_id         text NOT NULL,
        identifier_type  smallint NOT NULL REFERENCES identifier_types(code),
        starts_at              timestamp NOT NULL,
        duration_min        smallint NOT NULL CHECK (duration_min > 0),
        ends_at                 timestamp GENERATED ALWAYS AS (starts_at + duration_min * interval '1 minute') STORED,
        status              text NOT NULL
          CHECK (status IN ('scheduled','confirmed','arrived','attended','cancelled','no_show')),
        origin              text NOT NULL DEFAULT 'schedule' CHECK (origin IN ('schedule','recovered_slot')),
        created_at           timestamp NOT NULL DEFAULT (now() AT TIME ZONE 'America/Santiago'),
        updated_at      timestamp NOT NULL DEFAULT (now() AT TIME ZONE 'America/Santiago')
      );

ALTER TABLE appointments ADD CONSTRAINT room_appointments_no_overlap
        EXCLUDE USING gist (center_id WITH =, room WITH =, tsrange(starts_at, ends_at) WITH &&)
        WHERE (status <> 'cancelled');

CREATE INDEX center_appointments_starts_at_idx ON appointments (center_id, starts_at);

CREATE INDEX patient_appointments_starts_at_idx ON appointments (patient_id, starts_at);

CREATE INDEX appointments_no_show_idx ON appointments (patient_id, starts_at) WHERE status = 'no_show';

CREATE TABLE attendance_history (
        id           bigserial PRIMARY KEY,
        patient_id  text NOT NULL,
        date        date NOT NULL,
        final_status text NOT NULL CHECK (final_status IN ('attended','no_show','cancelled')),
        UNIQUE (patient_id, date, final_status)
      );

CREATE INDEX history_no_show_idx ON attendance_history (patient_id, date)
         WHERE final_status = 'no_show';

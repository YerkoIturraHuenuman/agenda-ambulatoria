CREATE TABLE appointment_transitions (
        id         bigserial PRIMARY KEY,
        appointment_id    text NOT NULL REFERENCES appointments(id),
        from_status      text NOT NULL,
        to_status      text NOT NULL,
        user_id text NOT NULL REFERENCES users(id),
        at         timestamp NOT NULL
      );

CREATE INDEX appointment_transitions_appointment_idx ON appointment_transitions (appointment_id, at);

CREATE TABLE slots (
        id                  bigserial PRIMARY KEY,
        appointment_id             text NOT NULL UNIQUE REFERENCES appointments(id),
        center_id           text NOT NULL REFERENCES centers(id),
        professional_id      text NOT NULL REFERENCES professionals(id),
        room                 text NOT NULL,
        specialty_code smallint NOT NULL REFERENCES specialties(code),
        starts_at              timestamp NOT NULL,
        ends_at                 timestamp NOT NULL,
        status              text NOT NULL DEFAULT 'open' CHECK (status IN ('open','recovered')),
        released_at         timestamp NOT NULL,
        released_by        text NOT NULL REFERENCES users(id),
        recovered_at       timestamp,
        recovered_appointment_id  text REFERENCES appointments(id)
      );

CREATE INDEX status_center_slots_starts_at_idx ON slots (center_id, status, starts_at);

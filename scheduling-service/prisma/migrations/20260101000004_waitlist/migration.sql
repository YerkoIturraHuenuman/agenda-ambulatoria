CREATE TABLE waitlist (
        id                  bigserial PRIMARY KEY,
        patient_id         text NOT NULL,
        identifier_type  smallint NOT NULL REFERENCES identifier_types(code),
        specialty_code smallint NOT NULL REFERENCES specialties(code),
        center_id           text NOT NULL REFERENCES centers(id),
        priority           text NOT NULL CHECK (priority IN ('High','Medium','Low')),
        priority_rank      smallint GENERATED ALWAYS AS (
                              CASE priority WHEN 'High' THEN 1 WHEN 'Medium' THEN 2 ELSE 3 END
                            ) STORED,
        entry_date       date NOT NULL,
        status              text NOT NULL DEFAULT 'active' CHECK (status IN ('active','assigned')),
        UNIQUE (patient_id, specialty_code, center_id)
      );

CREATE INDEX order_waitlist_idx
        ON waitlist (center_id, specialty_code, priority_rank, entry_date, patient_id)
        WHERE status = 'active';

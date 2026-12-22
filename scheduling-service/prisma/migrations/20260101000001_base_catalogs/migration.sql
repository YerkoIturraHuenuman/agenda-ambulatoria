CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE specialties (code smallint PRIMARY KEY, name text NOT NULL);

CREATE TABLE clinic_consultations (code smallint PRIMARY KEY, name text NOT NULL);

CREATE TABLE identifier_types (code smallint PRIMARY KEY, name text NOT NULL);

CREATE TABLE regions (code smallint PRIMARY KEY, name text NOT NULL);

CREATE TABLE communes (code integer PRIMARY KEY, name text NOT NULL);

CREATE TABLE centers (
        id            text PRIMARY KEY,
        name        text NOT NULL,
        deis_code   text NOT NULL UNIQUE,
        region_code smallint NOT NULL REFERENCES regions(code),
        commune_code integer  NOT NULL REFERENCES communes(code)
      );

CREATE TABLE users (
        id        text PRIMARY KEY,
        name    text NOT NULL,
        role       text NOT NULL CHECK (role IN ('secretary', 'manager')),
        center_id text NOT NULL REFERENCES centers(id),
        active    boolean NOT NULL DEFAULT true
      );

CREATE TABLE professionals (
        id                 text PRIMARY KEY,
        name             text NOT NULL,
        center_id          text NOT NULL REFERENCES centers(id),
        specialty_code smallint NOT NULL REFERENCES specialties(code),
        usual_room       text NOT NULL
      );

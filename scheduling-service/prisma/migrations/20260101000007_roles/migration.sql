CREATE TABLE roles (
        code text PRIMARY KEY CHECK (code IN ('secretary', 'manager')),
        name text NOT NULL UNIQUE
      );

INSERT INTO roles (code, name) VALUES
        ('secretary', 'secretaria'),
        ('manager', 'jefatura');

ALTER TABLE users ADD COLUMN role_code text;

UPDATE users SET role_code = role;

ALTER TABLE users ALTER COLUMN role_code SET NOT NULL;

ALTER TABLE users DROP CONSTRAINT users_role_check;

ALTER TABLE users DROP COLUMN role;

ALTER TABLE users ADD CONSTRAINT users_role_code_fkey
        FOREIGN KEY (role_code) REFERENCES roles(code);

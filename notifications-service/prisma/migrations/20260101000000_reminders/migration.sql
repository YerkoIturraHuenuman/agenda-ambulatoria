CREATE TABLE "reminders" (
    "id"                  BIGSERIAL PRIMARY KEY,
    "appointment_id"             TEXT NOT NULL,
    "patient_id"         TEXT NOT NULL,
    "identifier_type"  SMALLINT NOT NULL,
    "center_id"           TEXT NOT NULL,
    "appointment_date"          DATE NOT NULL,
    "appointment_starts_at"         TIMESTAMP(6) NOT NULL,
    "professional"         TEXT NOT NULL,
    "specialty"        TEXT NOT NULL,
    "room"                 TEXT NOT NULL,
    "no_shows_90d"   SMALLINT NOT NULL,
    "no_show_risk" BOOLEAN NOT NULL,
    "status"              TEXT NOT NULL DEFAULT 'pending',
    "channel"               TEXT,
    "delivery_reference"    TEXT,
    "created_at"           TIMESTAMP(6) NOT NULL,
    "sent_at"          TIMESTAMP(6),
    "sent_by"         TEXT,

    CONSTRAINT "reminders_no_shows_90d_check" CHECK ("no_shows_90d" >= 0),
    CONSTRAINT "reminders_status_check" CHECK ("status" IN ('pending', 'sent')),
    CONSTRAINT "reminders_check" CHECK (("status" = 'sent') = ("sent_at" IS NOT NULL))
);

CREATE UNIQUE INDEX "reminders_appointment_id_key" ON "reminders"("appointment_id");

CREATE INDEX "reminders_queue_idx"
    ON "reminders"("center_id", "appointment_date", "no_shows_90d" DESC, "appointment_starts_at", "appointment_id");

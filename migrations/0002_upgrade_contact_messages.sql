-- Keep messages and legacy metadata when upgrading pre-existing databases.
-- Clean environments also pass through this migration from the initial schema.
CREATE TABLE shipsite_contact_messages_v2 (
  id TEXT NOT NULL PRIMARY KEY,
  message TEXT NOT NULL,
  email TEXT,
  created_at INTEGER NOT NULL,
  name TEXT,
  order_ref TEXT
);

INSERT INTO shipsite_contact_messages_v2 (id, message, email, created_at, name, order_ref)
SELECT id, message, NULLIF(email, ''),
       CASE WHEN typeof(created_at) = 'integer' THEN created_at
            WHEN created_at NOT GLOB '*[^0-9]*' AND created_at <> '' THEN CAST(created_at AS INTEGER)
            ELSE unixepoch(created_at) END,
       name, order_ref
FROM shipsite_contact_messages;

DROP TABLE shipsite_contact_messages;
ALTER TABLE shipsite_contact_messages_v2 RENAME TO shipsite_contact_messages;
CREATE INDEX shipsite_contact_messages_created_at ON shipsite_contact_messages (created_at);

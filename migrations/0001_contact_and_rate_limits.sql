CREATE TABLE IF NOT EXISTS shipsite_contact_messages (id TEXT NOT NULL PRIMARY KEY, message TEXT NOT NULL, email TEXT, created_at INTEGER NOT NULL, name TEXT, order_ref TEXT);
CREATE INDEX IF NOT EXISTS shipsite_contact_messages_created_at ON shipsite_contact_messages (created_at);
CREATE TABLE IF NOT EXISTS shipsite_contact_rate_limits (source_key TEXT NOT NULL PRIMARY KEY, attempts INTEGER NOT NULL CHECK (attempts BETWEEN 1 AND 5), expires_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS shipsite_contact_rate_limits_expires_at ON shipsite_contact_rate_limits (expires_at);

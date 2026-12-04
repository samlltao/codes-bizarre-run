-- Keep legacy columns writable for the live Worker until the release switches over.
ALTER TABLE shipsite_contact_messages ADD COLUMN path TEXT;
ALTER TABLE shipsite_contact_messages ADD COLUMN payload TEXT;

UPDATE shipsite_contact_messages
SET id = 'msg_' || lower(hex(randomblob(8))),
    path = '/contact/',
    payload = json_object('name', name, 'email', NULLIF(email, ''), 'message', message, 'order_ref', order_ref),
    created_at = COALESCE(strftime('%Y-%m-%dT%H:%M:%fZ', created_at),
                          strftime('%Y-%m-%dT%H:%M:%fZ', created_at, 'unixepoch'), created_at)
WHERE payload IS NULL;

-- A submission between migration and deployment must still reach the inbox.
CREATE TRIGGER shipsite_contact_legacy_insert
AFTER INSERT ON shipsite_contact_messages
WHEN NEW.payload IS NULL
BEGIN
  UPDATE shipsite_contact_messages
  SET id = 'msg_' || lower(hex(randomblob(8))),
      path = '/contact/',
      payload = json_object('name', NEW.name, 'email', NULLIF(NEW.email, ''), 'message', NEW.message, 'order_ref', NEW.order_ref),
      created_at = COALESCE(strftime('%Y-%m-%dT%H:%M:%fZ', NEW.created_at),
                            strftime('%Y-%m-%dT%H:%M:%fZ', NEW.created_at, 'unixepoch'), NEW.created_at)
  WHERE id = NEW.id;
END;

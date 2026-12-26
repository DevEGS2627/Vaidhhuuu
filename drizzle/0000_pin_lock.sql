CREATE TABLE IF NOT EXISTS lock_settings (
 id INTEGER PRIMARY KEY CHECK (id=1),
 salt TEXT NOT NULL,
 pin_hash TEXT NOT NULL,
 version TEXT NOT NULL,
 changed_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS lock_sessions (
 token_hash TEXT PRIMARY KEY,
 version TEXT NOT NULL,
 expires INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS lock_attempts (
 scope TEXT PRIMARY KEY,
 started INTEGER NOT NULL,
 n INTEGER NOT NULL
);

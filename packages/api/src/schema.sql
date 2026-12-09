CREATE TABLE IF NOT EXISTS hearts (
	id text PRIMARY KEY,
	created_at timestamptz NOT NULL DEFAULT now(),
	data jsonb NOT NULL,
	content_hash text NOT NULL UNIQUE,
	like_count integer NOT NULL DEFAULT 0,
	voter_id text NOT NULL,
	ip_hash text NOT NULL,
	username text
);

ALTER TABLE hearts ADD COLUMN IF NOT EXISTS username text;

CREATE INDEX IF NOT EXISTS hearts_ip_hash_created_at_idx ON hearts (ip_hash, created_at);
CREATE INDEX IF NOT EXISTS hearts_username_lower_idx ON hearts (lower(username));
CREATE INDEX IF NOT EXISTS hearts_new_idx ON hearts (created_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS hearts_popular_idx ON hearts (like_count DESC, created_at DESC, id DESC);

CREATE TABLE IF NOT EXISTS likes (
	heart_id text NOT NULL REFERENCES hearts (id),
	voter_id text NOT NULL,
	ip_hash text NOT NULL,
	created_at timestamptz NOT NULL DEFAULT now(),
	PRIMARY KEY (heart_id, voter_id)
);

CREATE INDEX IF NOT EXISTS likes_ip_hash_created_at_idx ON likes (ip_hash, created_at);

CREATE INDEX IF NOT EXISTS likes_ip_hash_heart_id_idx ON likes (ip_hash, heart_id);

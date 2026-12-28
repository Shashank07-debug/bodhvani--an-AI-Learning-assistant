CREATE TABLE concept_reviews (
                                 id          UUID PRIMARY KEY,
                                 session_id  UUID NOT NULL REFERENCES learning_sessions (id) ON DELETE CASCADE,
                                 concept     VARCHAR(300) NOT NULL,
                                 passed      BOOLEAN NOT NULL,
                                 reviewed_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX idx_reviews_session ON concept_reviews (session_id, reviewed_at);
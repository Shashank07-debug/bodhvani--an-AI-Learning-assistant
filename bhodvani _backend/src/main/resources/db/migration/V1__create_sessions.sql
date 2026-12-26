CREATE TABLE learning_sessions (
                                   id           UUID PRIMARY KEY,
                                   user_id      VARCHAR(100) NOT NULL,
                                   topic        VARCHAR(200) NOT NULL,
                                   notes        TEXT,
                                   language     VARCHAR(10)  NOT NULL,
                                   level        VARCHAR(20)  NOT NULL,
                                   max_turns    INTEGER      NOT NULL,
                                   plan         JSONB,
                                   status       VARCHAR(20)  NOT NULL,
                                   created_at   TIMESTAMPTZ  NOT NULL DEFAULT now(),
                                   completed_at TIMESTAMPTZ
);

CREATE INDEX idx_sessions_user ON learning_sessions (user_id, created_at DESC);
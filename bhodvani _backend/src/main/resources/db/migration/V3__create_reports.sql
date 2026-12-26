CREATE TABLE learning_reports (
                                  id               UUID PRIMARY KEY,
                                  session_id       UUID NOT NULL UNIQUE
                                      REFERENCES learning_sessions (id) ON DELETE CASCADE,
                                  concepts         JSONB NOT NULL,
                                  recall_questions JSONB NOT NULL,
                                  next_topic       VARCHAR(300),
                                  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);
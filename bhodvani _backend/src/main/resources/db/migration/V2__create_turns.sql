CREATE TABLE session_turns (
                               id             UUID PRIMARY KEY,
                               session_id     UUID NOT NULL REFERENCES learning_sessions (id) ON DELETE CASCADE,
                               turn_no        INTEGER NOT NULL,
                               client_turn_id VARCHAR(100) NOT NULL,
                               question       TEXT NOT NULL,
                               answer         TEXT,
                               kind           VARCHAR(20) NOT NULL,
                               feedback       TEXT NOT NULL,
                               action         VARCHAR(10) NOT NULL,
                               next_question  TEXT,
                               concept        VARCHAR(200),
                               created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
                               UNIQUE (session_id, turn_no),
                               UNIQUE (session_id, client_turn_id)
);
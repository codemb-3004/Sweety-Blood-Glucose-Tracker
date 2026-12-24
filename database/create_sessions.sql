CREATE TABLE session (
    sid VARCHAR PRIMARY KEY,
    sess JSON NOT NULL,
    expire TIMESTAMP(6) NOT NULL
);

CREATE INDEX session_expire_idx ON session (expire);

GRANT SELECT, INSERT, UPDATE, DELETE ON session TO sweety_app;
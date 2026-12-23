GRANT CONNECT ON DATABASE sweety TO sweety_app;

GRANT USAGE ON SCHEMA public TO sweety_app;

GRANT SELECT, INSERT ON users TO sweety_app;

GRANT SELECT, INSERT, UPDATE, DELETE ON readings TO sweety_app;
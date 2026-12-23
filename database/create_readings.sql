CREATE TABLE readings (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    reading_date DATE NOT NULL,
    time_slot VARCHAR(20) NOT NULL,
    glucose_value INTEGER NOT NULL,

    CHECK (glucose_value BETWEEN 40 AND 600),

    CHECK (time_slot IN (
        'morning',
        'after_breakfast',
        'after_lunch',
        'after_dinner'
    )),

    UNIQUE (user_id, reading_date, time_slot)
);
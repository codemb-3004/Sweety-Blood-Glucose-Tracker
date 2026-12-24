const express = require("express");
const pool = require("../db");
const requireAuth = require("../middleware/requireAuth");
const { validateReading, validateReadingDate, slotLabels } = require("../validation/reading");

const router = express.Router();

router.use(requireAuth);

router.param("id", (req, res, next, id) => {
    if (!/^\d+$/.test(id) || Number(id) < 1 || Number(id) > 2147483647) {
        return res.status(400).json({ message: "Invalid reading ID." });
    }

    next();
});

function duplicateMessage(timeSlot) {
    const article = timeSlot === "morning" ? "a" : "an";
    return `You already have ${article} ${slotLabels[timeSlot]} reading for this date.`;
}

router.post("/", async (req, res) => {
    const reading = req.body || {};
    const error = validateReading(reading);

    if (error) {
        return res.status(400).json({ message: error });
    }

    const { date, timeSlot, value } = reading;
    const userId = req.session.userId;

    try {
        const result = await pool.query(
            `INSERT INTO readings (user_id, reading_date, time_slot, glucose_value)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (user_id, reading_date, time_slot) DO NOTHING
             RETURNING id, reading_date::text AS date,
                       time_slot AS "timeSlot", glucose_value AS value`,
            [userId, date, timeSlot, value]
        );

        if (result.rowCount === 0) {
            const count = await pool.query(
                `SELECT COUNT(*)::int AS total
                 FROM readings
                 WHERE user_id = $1 AND reading_date = $2`,
                [userId, date]
            );

            if (count.rows[0].total === 4) {
                return res.status(409).json({
                    message: "You can add only 4 readings per day."
                });
            }

            return res.status(409).json({
                message: `You already have an ${slotLabels[timeSlot]} reading for this date.`
            });
        }

        res.status(201).json({
            message: "Reading saved.",
            reading: result.rows[0]
        });
    } catch (error) {
        console.error("Could not save reading:", error.code);
        res.status(500).json({
            message: "Could not save the reading. Please try again."
        });
    }
});

router.get("/", async (req, res) => {
    const { date } = req.query;
    const error = validateReadingDate(date);

    if (error) {
        return res.status(400).json({ message: error });
    }

    try {
        const result = await pool.query(
            `SELECT id, reading_date::text AS date,
                    time_slot AS "timeSlot", glucose_value AS value
             FROM readings
             WHERE user_id = $1 AND reading_date = $2
             ORDER BY CASE time_slot
                 WHEN 'morning' THEN 1
                 WHEN 'after_breakfast' THEN 2
                 WHEN 'after_lunch' THEN 3
                 WHEN 'after_dinner' THEN 4
             END`,
            [req.session.userId, date]
        );

        res.json({ readings: result.rows });
    } catch (error) {
        console.error("Could not load readings:", error.code);
        res.status(500).json({
            message: "Could not load readings. Please try again."
        });
    }
});

router.put("/:id", async (req, res) => {
    const reading = req.body || {};
    const error = validateReading(reading);

    if (error) {
        return res.status(400).json({ message: error });
    }

    const { date, timeSlot, value } = reading;

    try {
        const result = await pool.query(
            `UPDATE readings
             SET reading_date = $1, time_slot = $2, glucose_value = $3
             WHERE id = $4 AND user_id = $5
             RETURNING id, reading_date::text AS date,
                       time_slot AS "timeSlot", glucose_value AS value`,
            [date, timeSlot, value, req.params.id, req.session.userId]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({ message: "Reading not found." });
        }

        res.json({
            message: "Reading updated.",
            reading: result.rows[0]
        });
    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({ message: duplicateMessage(timeSlot) });
        }

        console.error("Could not update reading:", error.code);
        res.status(500).json({
            message: "Could not update the reading. Please try again."
        });
    }
});

router.delete("/:id", async (req, res) => {
    try {
        const result = await pool.query(
            "DELETE FROM readings WHERE id = $1 AND user_id = $2",
            [req.params.id, req.session.userId]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({ message: "Reading not found." });
        }

        res.json({ message: "Reading deleted." });
    } catch (error) {
        console.error("Could not delete reading:", error.code);
        res.status(500).json({
            message: "Could not delete the reading. Please try again."
        });
    }
});

module.exports = router;
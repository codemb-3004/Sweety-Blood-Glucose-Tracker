const express = require("express");
const pool = require("../db");
const requireAuth = require("../middleware/requireAuth");
const { validateReadingDate } = require("../validation/reading");
const { getReportRanges } = require("../reports/dateRanges");
const { summarizeReadings } = require("../reports/summary");

const router = express.Router();

router.get("/", requireAuth, async (req, res) => {
    const { date } = req.query;
    const error = validateReadingDate(date);

    if (error) {
        return res.status(400).json({ message: error });
    }

    const ranges = getReportRanges(date);

    try {
        const result = await pool.query(
            `SELECT id, reading_date::text AS date,
                    time_slot AS "timeSlot", glucose_value AS value
             FROM readings
             WHERE user_id = $1 AND reading_date BETWEEN $2 AND $3
             ORDER BY reading_date, CASE time_slot
                 WHEN 'morning' THEN 1
                 WHEN 'after_breakfast' THEN 2
                 WHEN 'after_lunch' THEN 3
                 WHEN 'after_dinner' THEN 4
             END`,
            [req.session.userId, ranges.monthly.start, date]
        );

        const readings = result.rows;
        const daily = readings.filter(reading => reading.date === date);
        const monthToDate = readings.filter(
            reading => reading.date >= ranges.monthToDate.start
        );
        const monthly = readings.filter(
            reading => reading.date <= ranges.monthly.end
        );

        res.json({
            daily: {
                ...ranges.daily,
                ...summarizeReadings(daily),
                readings: daily
            },
            monthToDate: {
                ...ranges.monthToDate,
                ...summarizeReadings(monthToDate)
            },
            monthly: {
                ...ranges.monthly,
                ...summarizeReadings(monthly)
            }
        });
    } catch (error) {
        console.error("Could not load reports:", error.code);
        res.status(500).json({
            message: "Could not load reports. Please try again."
        });
    }
});

module.exports = router;
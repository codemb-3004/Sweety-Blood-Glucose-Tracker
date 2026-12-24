function summarizeReadings(readings) {
    const count = readings.length;

    if (count === 0) {
        return {
            count: 0,
            highest: null,
            lowest: null,
            average: null
        };
    }

    const values = readings.map(reading => reading.value);
    const total = values.reduce((sum, value) => sum + value, 0);

    return {
        count,
        highest: Math.max(...values),
        lowest: Math.min(...values),
        average: Number((total / count).toFixed(1))
    };
}

module.exports = { summarizeReadings };
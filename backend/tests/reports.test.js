const test = require("node:test");
const assert = require("node:assert/strict");
const { getReportRanges } = require("../reports/dateRanges");
const { summarizeReadings } = require("../reports/summary");

test("March reports include the whole leap-year February", () => {
    assert.deepEqual(getReportRanges("2024-03-15"), {
        daily: { start: "2024-03-15", end: "2024-03-15" },
        monthToDate: { start: "2024-03-01", end: "2024-03-15" },
        monthly: { start: "2024-02-01", end: "2024-02-29" }
    });
});

test("January uses December of the previous year", () => {
    const { monthly } = getReportRanges("2026-01-10");

    assert.deepEqual(monthly, {
        start: "2025-12-01",
        end: "2025-12-31"
    });
});

test("calculates all four statistics and rounds the average", () => {
    const readings = [{ value: 95 }, { value: 120 }, { value: 140 }];

    assert.deepEqual(summarizeReadings(readings), {
        count: 3,
        highest: 140,
        lowest: 95,
        average: 118.3
    });
});

test("returns no statistics when there are no readings", () => {
    assert.deepEqual(summarizeReadings([]), {
        count: 0,
        highest: null,
        lowest: null,
        average: null
    });
});
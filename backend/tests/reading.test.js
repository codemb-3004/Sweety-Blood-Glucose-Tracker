const test = require("node:test");
const assert = require("node:assert/strict");
const { validateReading } = require("../validation/reading");

const validReading = {
    date: "2024-02-29",
    timeSlot: "after_lunch",
    value: 120
};

test("accepts both glucose limits", () => {
    assert.equal(validateReading({ ...validReading, value: 40 }), null);
    assert.equal(validateReading({ ...validReading, value: 600 }), null);
});

test("shows a required message for an empty value", () => {
    assert.equal(
        validateReading({ ...validReading, value: "" }),
        "Please enter a glucose value."
    );
});

test("rejects decimals and values outside the range", () => {
    for (const value of [39, 120.5, 601]) {
        assert.equal(
            validateReading({ ...validReading, value }),
            "Value must be a whole number between 40 and 600 mg/dl."
        );
    }
});

test("rejects an impossible calendar date", () => {
    assert.equal(
        validateReading({ ...validReading, date: "2026-02-30" }),
        "Please enter a valid date."
    );
});

test("rejects a future date", () => {
    assert.equal(
        validateReading({ ...validReading, date: "2099-01-01" }),
        "Date cannot be in the future."
    );
});

test("rejects an unknown time slot", () => {
    assert.equal(
        validateReading({ ...validReading, timeSlot: "bedtime" }),
        "Please select a valid time slot."
    );
});
function validateGlucoseValue(value) {
    if (value === undefined || value === null || (typeof value === "string" && value.trim() === "")) {
        return "Please enter a glucose value.";
    }

    if (!Number.isInteger(value) || value < 40 || value > 600) {
        return "Value must be a whole number between 40 and 600 mg/dl.";
    }

    return null;
}

function validateReadingDate(date) {
    if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return "Please enter a valid date in YYYY-MM-DD format.";
    }

    const [year, month, day] = date.split("-").map(Number);
    const selectedDate = new Date(year, month - 1, day);

    if (selectedDate.getFullYear() !== year || selectedDate.getMonth() !== month - 1 || selectedDate.getDate() !== day) {
        return "Please enter a valid date.";
    }

    if (selectedDate > new Date()) {
        return "Date cannot be in the future.";
    }

    return null;
}

const slotLabels = {
    morning: "Morning (fasting)",
    after_breakfast: "After breakfast",
    after_lunch: "After lunch",
    after_dinner: "After dinner"
};

function validateReading({ date, timeSlot, value }) {
    const valueError = validateGlucoseValue(value);
    if (valueError) {
        return valueError;
    }

    const dateError = validateReadingDate(date);
    if (dateError) {
        return dateError;
    }

    if (typeof timeSlot !== "string" || !Object.hasOwn(slotLabels, timeSlot)) {
        return "Please select a valid time slot.";
    }

    return null;
}

module.exports = { validateGlucoseValue, validateReadingDate, validateReading, slotLabels};
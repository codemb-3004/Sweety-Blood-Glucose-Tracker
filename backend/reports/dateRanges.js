function getReportRanges(date) {
    const [year, month] = date.split("-").map(Number);
    const monthStart = `${date.slice(0, 7)}-01`;

    const previousMonthEnd = new Date(Date.UTC(year, month - 1, 0))
        .toISOString()
        .slice(0, 10);

    const previousMonthStart = `${previousMonthEnd.slice(0, 7)}-01`;

    return {
        daily: { start: date, end: date },
        monthToDate: { start: monthStart, end: date },
        monthly: { start: previousMonthStart, end: previousMonthEnd }
    };
}

module.exports = { getReportRanges };
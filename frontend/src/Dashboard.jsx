import { slotLabels } from './slots.js'
import { useEffect, useState } from 'react'
import ReportCard from './ReportCard.jsx'

function getToday() {
    const now = new Date()
    const year = now.getFullYear()
    const month = String(now.getMonth() + 1).padStart(2, '0')
    const day = String(now.getDate()).padStart(2, '0')

    return `${year}-${month}-${day}`
}

function Dashboard() {
    const [date, setDate] = useState(getToday)
    const [reports, setReports] = useState(null)
    const [error, setError] = useState('')

    useEffect(() => {
        if (!date) return

        const controller = new AbortController()

        async function loadReports() {
            try {
                const response = await fetch(`/api/reports?date=${date}`, {
                    signal: controller.signal,
                })
                const data = await response.json()

                if (!response.ok) {
                    setError(data.message)
                    return
                }

                setReports(data)
            } catch {
                if (!controller.signal.aborted) {
                    setError('Could not load reports. Please try again.')
                }
            }
        }

        loadReports()
        return () => controller.abort()
    }, [date])

    function handleDateChange(event) {
        setDate(event.target.value)
        setReports(null)
        setError('')
    }

    return (
        <section>
            <label>
                Reading date
                <input
                    type="date"
                    value={date}
                    max={getToday()}
                    onChange={handleDateChange}
                    required
                />
            </label>

            {!date && <p>Please choose a date.</p>}
            {error && <p role="alert">{error}</p>}
            {date && !reports && !error && <p role="status">Loading reports…</p>}

            {reports && (
                <div className="report-grid">
                    <ReportCard title="Daily" report={reports.daily} />
                    <ReportCard title="Month-to-date" report={reports.monthToDate} />
                    <ReportCard title="Monthly" report={reports.monthly} />
                </div>
            )}

            {reports && reports.daily.count > 0 && (
                <table className="readings-table">
                    <caption>Daily readings</caption>
                    <thead>
                        <tr>
                            <th scope="col">Time slot</th>
                            <th scope="col">Glucose (mg/dl)</th>
                        </tr>
                    </thead>
                    <tbody>
                        {reports.daily.readings.map(reading => (
                            <tr key={reading.id}>
                                <td>{slotLabels[reading.timeSlot]}</td>
                                <td>{reading.value}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}

        </section>
    )
}

export default Dashboard
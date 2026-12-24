import ReadingForm from './ReadingForm.jsx'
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
    const [revision, setRevision] = useState(0)
    const [editing, setEditing] = useState(null)
    const [notice, setNotice] = useState('')
    const [saving, setSaving] = useState(false)
    const today = getToday()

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
    }, [date, revision])

    function handleDateChange(event) {
        setDate(event.target.value)
        setNotice('')
        setReports(null)
        setError('')
        setEditing(null)
    }

    function handleSaved(savedDate, message) {
        setEditing(null)
        setDate(savedDate)
        setNotice(message)
        setReports(null)
        setError('')
        setRevision(current => current + 1)
    }

    async function handleDelete(reading) {
        const slot = slotLabels[reading.timeSlot]
        const confirmed = window.confirm(
            `Delete ${slot} — ${reading.value} mg/dl on ${reading.date}?`
        )
        if (!confirmed) return

        setSaving(true)
        setNotice('')
        setError('')

        try {
            const response = await fetch(`/api/readings/${reading.id}`, {
                method: 'DELETE',
            })
            const data = await response.json()

            if (!response.ok) {
                setError(data.message)
                return
            }

            handleSaved(date, data.message)
        } catch {
            setError('Could not delete the reading. Please try again.')
        } finally {
            setSaving(false)
        }
    }

    return (
        <section className="dashboard">
            <label className="date-picker">
                Reading date
                <input
                    type="date"
                    value={date}
                    max={today}
                    disabled={saving}
                    onChange={handleDateChange}
                    required
                />
            </label>

            {date && (
                <ReadingForm
                    key={editing?.id ?? date}
                    date={date}
                    today={today}
                    editing={editing}
                    saving={saving}
                    onSaving={busy => {
                        if (busy) setError('')
                        setSaving(busy)
                        setNotice('')
                    }}
                    onCancel={() => setEditing(null)}
                    onSaved={handleSaved}
                />
            )}

            {notice && <p role="status">{notice}</p>}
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
                            <th scope="col">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {reports.daily.readings.map(reading => (
                            <tr key={reading.id}>
                                <td>{slotLabels[reading.timeSlot]}</td>
                                <td>{reading.value}</td>
                                <td>
                                    <div className="row-actions">
                                        <button
                                            type="button"
                                            disabled={saving}
                                            onClick={() => {
                                                setNotice('')
                                                setEditing(reading)
                                            }}
                                        >
                                            Edit
                                        </button>
                                        <button
                                            type="button"
                                            className="delete-reading"
                                            disabled={saving || Boolean(editing)}
                                            onClick={() => handleDelete(reading)}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </section>
    )
}

export default Dashboard

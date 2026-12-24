import { useEffect, useRef, useState } from 'react'
import { slotLabels } from './slots.js'

function ReadingForm({ date, today, editing, saving, onSaving, onCancel, onSaved }) {
  const [message, setMessage] = useState('')
  const valueInput = useRef(null)

  useEffect(() => {
    if (editing) valueInput.current.focus()
  }, [editing])

  async function handleSubmit(event) {
    event.preventDefault()

    const form = event.currentTarget
    const fields = new FormData(form)
    const rawValue = fields.get('value')

    const reading = {
      date: editing ? fields.get('date') : date,
      timeSlot: fields.get('timeSlot'),
      value: rawValue === '' ? null : Number(rawValue),
    }

    const url = editing ? `/api/readings/${editing.id}` : '/api/readings'
    onSaving(true)
    setMessage('')

    try {
      const response = await fetch(url, {
        method: editing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reading),
      })
      const data = await response.json()

      if (!response.ok) {
        setMessage(data.message)
        return
      }

      form.reset()
      onSaved(data.reading.date, data.message)
    } catch {
      setMessage('Could not save the reading. Please try again.')
    } finally {
      onSaving(false)
    }
  }

  return (
    <form
      className={editing ? 'reading-form editing' : 'reading-form'}
      onSubmit={handleSubmit}
      noValidate
    >
      <h2>{editing ? 'Edit reading' : 'Add a reading'}</h2>

      {editing && (
        <label>
          Reading date
          <input name="date" type="date" defaultValue={editing.date} max={today} required />
        </label>
      )}

      <label>
        Time slot
        <select name="timeSlot" defaultValue={editing?.timeSlot}>
          {Object.entries(slotLabels).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
      </label>

      <label>
        Glucose (mg/dl)
        <input
          ref={valueInput}
          name="value"
          type="number"
          defaultValue={editing?.value}
          min={40}
          max={600}
          step={1}
          required
        />
      </label>

      <button type="submit" disabled={saving}>
        {saving ? 'Saving…' : editing ? 'Save changes' : 'Save reading'}
      </button>
      {editing && (
        <button type="button" disabled={saving} onClick={onCancel}>
          Cancel
        </button>
      )}
      {message && <p role="alert">{message}</p>}
    </form>
  )
}

export default ReadingForm

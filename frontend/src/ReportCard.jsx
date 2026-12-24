const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

function ReportCard({ title, report }) {
  const start = dateFormatter.format(new Date(report.start))
  const end = dateFormatter.format(new Date(report.end))

  return (
    <article className="report-card">
      <h2>{title}</h2>
      <p>{start === end ? start : `${start} – ${end}`}</p>

      {report.count === 0 ? (
        <p>No readings recorded for this period yet.</p>
      ) : (
        <dl>
          <dt>Readings</dt>
          <dd>{report.count}</dd>
          <dt>Highest</dt>
          <dd>{report.highest} mg/dl</dd>
          <dt>Lowest</dt>
          <dd>{report.lowest} mg/dl</dd>
          <dt>Average</dt>
          <dd>{report.average.toFixed(1)} mg/dl</dd>
        </dl>
      )}
    </article>
  )
}

export default ReportCard
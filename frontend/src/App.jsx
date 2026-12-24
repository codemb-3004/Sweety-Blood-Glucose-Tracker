import { useState } from 'react'

function App() {
  const [message, setMessage] = useState('')

  async function checkApi() {
    setMessage('Checking connection…')

    try {
      const response = await fetch('/api/health')
      const data = await response.json()
      setMessage(data.message)
    } catch {
      setMessage('Could not reach the API.')
    }
  }

  return (
    <main>
      <h1>Sweety</h1>
      <button onClick={checkApi}>Check connection</button>
      <p role="status">{message}</p>
    </main>
  )
}

export default App
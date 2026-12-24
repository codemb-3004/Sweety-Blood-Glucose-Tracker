import { useState } from 'react'

function AuthForm({ onLogin }) {
    const [isSigningUp, setIsSigningUp] = useState(false)
    const [message, setMessage] = useState('')
    const [busy, setBusy] = useState(false)

    async function handleSubmit(event) {
        event.preventDefault()

        const fields = Object.fromEntries(new FormData(event.currentTarget))
        const endpoint = isSigningUp ? 'register' : 'login'

        setBusy(true)
        setMessage('')

        try {
            const response = await fetch(`/api/auth/${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(fields),
            })

            const data = await response.json()

            if (!response.ok) {
                setMessage(data.message)
                return
            }

            if (isSigningUp) {
                setIsSigningUp(false)
                setMessage('Account created. Please log in.')
            } else {
                onLogin(data.user)
            }
        } catch {
            setMessage('Could not reach the server. Please try again.')
        } finally {
            setBusy(false)
        }
    }

    return (
        <section className="auth-panel">
            <h2>{isSigningUp ? 'Create an account' : 'Log in'}</h2>

            <form key={isSigningUp ? 'signup' : 'login'} onSubmit={handleSubmit}>
                {isSigningUp && (
                    <label>
                        Name
                        <input name="name" autoComplete="name" maxLength={100} required />
                    </label>
                )}

                <label>
                    Email
                    <input name="email" type="email" autoComplete="email" required />
                </label>

                <label>
                    Password
                    <input
                        name="password"
                        type="password"
                        autoComplete={isSigningUp ? 'new-password' : 'current-password'}
                        required
                    />
                </label>

                <button type="submit" disabled={busy}>
                    {isSigningUp ? 'Sign up' : 'Log in'}
                </button>
            </form>

            <p role="status">{message}</p>

            <button
                type="button"
                disabled={busy}
                onClick={() => {
                    setMessage('')
                    setIsSigningUp(!isSigningUp)
                }}
            >
                {isSigningUp ? 'Back to login' : 'Create an account'}
            </button>
        </section>
    )
}

export default AuthForm

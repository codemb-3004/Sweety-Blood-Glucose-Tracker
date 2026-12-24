import { useState } from 'react'

function AuthForm({ onLogin }) {
    const [isSigningUp, setIsSigningUp] = useState(false)
    const [message, setMessage] = useState('')
    const [busy, setBusy] = useState(false)
    const [showPassword, setShowPassword] = useState(false)
    const passwordAction = showPassword ? 'Hide password' : 'Show password'

    async function handleSubmit(event) {
        event.preventDefault()

        const fields = Object.fromEntries(new FormData(event.currentTarget))
        const endpoint = isSigningUp ? 'register' : 'login'

        setShowPassword(false)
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

                <div className="password-field">
                    <label htmlFor="password">Password</label>
                    <input
                        id="password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete={isSigningUp ? 'new-password' : 'current-password'}
                        required
                    />
                    <button
                        type="button"
                        className="password-toggle"
                        aria-label={passwordAction}
                        title={passwordAction}
                        aria-controls="password"
                        onClick={() => setShowPassword(!showPassword)}
                    >
                        <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            aria-hidden="true"
                        >
                            <path d="M2 12C5 7 8 5 12 5s7 2 10 7c-3 5-6 7-10 7s-7-2-10-7Z" />
                            <circle cx="12" cy="12" r="3" />
                            {showPassword && <path d="M3 3l18 18" />}
                        </svg>
                    </button>
                </div>

                <button type="submit" disabled={busy}>
                    {isSigningUp ? 'Sign up' : 'Log in'}
                </button>
            </form>

            {message && <p role="status">{message}</p>}

            <button
                type="button"
                disabled={busy}
                onClick={() => {
                    setShowPassword(false)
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

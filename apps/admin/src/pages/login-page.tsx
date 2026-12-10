import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input, Label, useToast } from '@template/ui'
import type { FormEvent } from 'react'
import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { signIn, signUp, useSession } from '../lib/auth-client.js'

type Mode = 'sign-in' | 'sign-up'

/** The only unauthenticated screen. Swap the two `signIn`/`signUp` calls for
 * whichever Better Auth methods a real deployment enables. */
export function LoginPage() {
  const { data, isPending } = useSession()
  const navigate = useNavigate()
  const location = useLocation()
  const { toast } = useToast()

  const [mode, setMode] = useState<Mode>('sign-in')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!isPending && data?.user) {
    const from = (location.state as { from?: { pathname: string } } | null)?.from
    return <Navigate to={from?.pathname ?? '/'} replace />
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)
    const result =
      mode === 'sign-in' ? await signIn.email({ email, password }) : await signUp.email({ name, email, password })
    setSubmitting(false)

    if (result.error) {
      toast({ title: 'Could not sign in', description: result.error.message, variant: 'danger' })
      return
    }
    navigate('/', { replace: true })
  }

  return (
    <div className="flex min-h-dvh items-center justify-center p-6">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <div className="flex gap-2">
            <Button
              type="button"
              variant={mode === 'sign-in' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setMode('sign-in')}
            >
              Sign in
            </Button>
            <Button
              type="button"
              variant={mode === 'sign-up' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setMode('sign-up')}
            >
              Sign up
            </Button>
          </div>
          <CardTitle>{mode === 'sign-in' ? 'Welcome back' : 'Create an account'}</CardTitle>
          <CardDescription>
            {mode === 'sign-in' ? 'Sign in to manage your items.' : 'Sign up to start managing items.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            {mode === 'sign-up' ? (
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="name">Name</Label>
                <Input id="name" value={name} onChange={(event) => setName(event.target.value)} required />
              </div>
            ) : null}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                minLength={8}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </div>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Working…' : mode === 'sign-in' ? 'Sign in' : 'Sign up'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

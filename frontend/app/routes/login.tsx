import { data, Form, Link, redirect } from 'react-router'
import { Field, FieldGroup, FieldLabel } from '~/components/ui/field'
import { Input } from '~/components/ui/input'
import { Button } from '~/components/ui/button'
import type { Route } from '../../.react-router/types/app/routes/+types/home'
import { commitSession, getSession } from '~/sessions.server'
import {Alert, AlertDescription, AlertTitle} from '~/components/ui/alert'
import { AlertCircleIcon } from 'lucide-react'

export function meta({}: Route.MetaArgs) {
  return [
    { title: 'Log In | Cafe and Wifi' },
    { name: 'description', content: '' },
  ]
}

export async function loader({ request }: Route.LoaderArgs) {
  const session = await getSession(request.headers.get('Cookie'))
  if (session.has('access_token')) {
    return redirect('/')
  }
  return data(
    {
      error: session.get('error'),
    },
    {
      headers: {
        'Set-Cookie': await commitSession(session),
      },
    }
  )
}

export async function action({ request }: Route.ActionArgs) {
  const session = await getSession(request.headers.get('Cookie'))
  const form = await request.formData()
  const email = form.get('email')
  const password = form.get('password')
  if (!email || !password) {
    // TODO: error handling
    return
  }
  const response = await fetch(`${process.env.FLASK_ADDR}/login`, {
    method: 'post',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email,
      password,
    }),
  })
  if (response.ok) {
    const data = await response.json();
    if (data.access_token) {
      session.set('access_token', data.access_token)
      session.set('isAdmin', data.admin)
      return redirect('/', {
        headers: {
          'Set-Cookie': await commitSession(session),
        },
      })
    }
  }
  session.flash('error', 'Invalid username/password');
  return redirect('/login', {
    headers: {
      'Set-Cookie': await commitSession(session),
    },
  });
}

export default function Login({ loaderData }: Route.ComponentProps) {
  const { error } = loaderData
  return (
    <article className="max-w-6xl mx-auto px-8">
      <h1 className="font-bold text-6xl mb-8">Log In</h1>
      <p className="mb-8">
        No account yet?{' '}
        <Link to="/register" className="underline">
          Register
        </Link>
        !
      </p>
      <Form method="post">
        {error ? (
          <Alert variant="destructive">
            <AlertCircleIcon />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}
        <FieldGroup className="mb-8">
          <Field>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input id="email" name="email" type="email" required />
          </Field>
          <Field>
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <Input id="password" name="password" type="password" required />
          </Field>
        </FieldGroup>
        <Button type="submit" size="lg">
          Submit
        </Button>
      </Form>
    </article>
  )
}

import { Form, redirect } from 'react-router'
import { Field, FieldGroup, FieldLabel } from '~/components/ui/field'
import { Input } from '~/components/ui/input'
import type { Route } from '../../.react-router/types/app/routes/+types/home'
import { Button } from '~/components/ui/button'

export function meta({}: Route.MetaArgs) {
  return [
    { title: 'Register | Cafe and Wifi' },
    { name: 'description', content: '' },
  ]
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData()
  const email = formData.get('email')
  const password = formData.get('password')
  if (!email || !password) {
    // TODO: error handling
    return
  }
  const response = await fetch(`${process.env.FLASK_ADDR}/register`, {
    method: 'post',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email,
      password,
    }),
  });
  if (response.ok) {
    return redirect('/')
  }
}

export default function Register() {
  return (
    <article className="max-w-6xl mx-auto px-8">
      <h1 className="font-bold text-6xl mb-8">Register</h1>
      <Form method="post">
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

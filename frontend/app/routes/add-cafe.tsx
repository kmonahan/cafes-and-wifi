import type { Route } from '../../.react-router/types/app/routes/+types/home'
import PageLayout from "~/components/PageLayout/PageLayout";
import CafeForm from "~/components/CafeForm/CafeForm";
import {commitSession, getSession} from "~/sessions.server";
import {redirect} from "react-router";

export function meta({}: Route.MetaArgs) {
  return [
    { title: 'Add a Cafe | Cafe and Wifi' },
    { name: 'description', content: '' },
  ]
}

export async function action({ request }: Route.ActionArgs) {
  const session = await getSession(request.headers.get('Cookie'));
  if (!session.has('access_token')) {
    session.flash('error', 'Sorry but no.');
    return redirect('/', {
      headers: {
        'Set-Cookie': await commitSession(session),
      },
    });
  }
  const formData = await request.formData();
  const response = await fetch(`${process.env.FLASK_ADDR}/add`, {
    method: 'post',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${session.get('access_token')}`,
    },
    body: JSON.stringify({
      name: formData.get('name'),
      map_url: formData.get('map_url'),
      img_url: formData.get('img_url'),
      location: formData.get('location'),
      seats: formData.get('seats'),
      coffee_price: formData.get('coffee_price'),
      has_toilet: formData.get('has_toilet') ?? false,
      has_wifi: formData.get('has_wifi') ?? false,
      has_sockets: formData.get('has_sockets') ?? false,
      can_take_calls: formData.get('can_take_calls') ?? false,
    }),
  });
  const details = await response.json();
  if (!response.ok) {
    session.flash('error', details?.error);
    return redirect('/', {
      headers: {
        'Set-Cookie': await commitSession(session),
      },
    });
  }
  session.flash('success', details?.success);
  return redirect('/', {
    headers: {
      'Set-Cookie': await commitSession(session),
    },
  });
}

export default function AddCafe() {
  return (
    <PageLayout isLoggedIn={true}>
    <article className="max-w-6xl mx-auto px-8">
      <h1 className="font-bold text-6xl mb-8">Add a Cafe</h1>
      <CafeForm />
    </article>
    </PageLayout>
  )
}

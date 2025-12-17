import type { Route } from '../../.react-router/types/app/routes/+types/home'
import { commitSession, getSession } from '~/sessions.server'
import {data, redirect} from 'react-router'
import PageLayout from '~/components/PageLayout/PageLayout'
import CafeForm from "~/components/CafeForm/CafeForm";
import type {Cafe} from "~/types";

export async function loader({ params, request }: Route.LoaderArgs) {
  const { cafeId } = params
  const response = await fetch(`${process.env.FLASK_ADDR}/cafe/${cafeId}`)
  const session = await getSession(request.headers.get('Cookie'))
  const response_data = await response.json()
  return data(
    {
      cafe: response_data.cafe as Cafe,
      isLoggedIn: session.has('access_token'),
      isAdmin: session.get('isAdmin'),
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
  const cafeId = formData.get('id');
  if (!cafeId) {
    session.flash('error', 'Unable to do the thing.')
    return redirect('/', {
      headers: {
        'Set-Cookie': await commitSession(session),
      },
    });
  }
  const response = await fetch(`${process.env.FLASK_ADDR}/edit/${cafeId}`, {
    method: 'patch',
    headers: {
      'Authorization': `Bearer ${session.get('access_token')}`,
      'Content-Type': 'application/json',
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
    session.flash('error', details?.message);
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

export function meta({}: Route.MetaArgs) {
  return [
    { title: 'Edit Cafe | Cafe and Wifi' },
    { name: 'description', content: '' },
  ]
}

export default function EditCafe({ loaderData }: Route.ComponentProps) {
  const {cafe, isLoggedIn} = loaderData;

  return (
    <PageLayout isLoggedIn={isLoggedIn}>
      <article className="max-w-6xl mx-auto px-8">
        <h1 className="font-bold text-6xl mb-8">Edit {cafe.name}</h1>
        <CafeForm data={cafe} />
      </article>
    </PageLayout>
  )
}

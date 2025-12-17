import type { Route } from './+types/home'
import CafeCard from '~/components/CafeCard/CafeCard'
import { ItemGroup } from '~/components/ui/item'
import Filters from '~/components/Filters/Filters'
import { useState } from 'react'
import {commitSession, getSession} from "~/sessions.server";
import {data, redirect} from "react-router";
import PageLayout from "~/components/PageLayout/PageLayout";
import {Alert, AlertDescription, AlertTitle} from "~/components/ui/alert";
import {AlertCircleIcon} from "lucide-react";
import {toast} from "sonner";
import SuccessToast from "~/components/SuccessToast/SuccessToast";

export function meta({}: Route.MetaArgs) {
  return [
    { title: 'Find a Cafe | Cafe and Wifi' },
    { name: 'description', content: '' },
  ]
}

export async function loader({request}: Route.LoaderArgs) {
  const response = await fetch(`${process.env.FLASK_ADDR}/all`);
  const session = await getSession(request.headers.get('Cookie'));
  const cafes = await response.json();
  return data(
    {
      cafes,
      isLoggedIn: session.has('access_token'),
      isAdmin: session.get('isAdmin'),
      error: session.get('error'),
      success: session.get('success')
    },
    {
      headers: {
        'Set-Cookie': await commitSession(session),
      },
    }
  );
}

export async function action({request}: Route.ActionArgs) {
  const session = await getSession(request.headers.get('Cookie'));
  if (!session.has('access_token')) {
    session.flash('error', 'Sorry but no.');
    return redirect('/', {
      headers: {
        'Set-Cookie': await commitSession(session),
      },
    });
  }
  const form = await request.formData()
  const cafe_id = form.get('id');
  const response = await fetch(`${process.env.FLASK_ADDR}/delete/${cafe_id}`, {
    method: 'delete',
    headers: {
      'Authorization': `Bearer ${session.get('access_token')}`
    }
  });
  if (!response.ok) {
    const details = await response.json();
    session.flash('error', details?.message);
    return redirect('/', {
      headers: {
        'Set-Cookie': await commitSession(session),
      },
    });
  }
  return {ok: response.ok}
}

interface CafeFilters {
  has_toilet: boolean
  has_sockets: boolean
  has_wifi: boolean
  can_take_calls: boolean
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const { cafes, isAdmin, isLoggedIn, error, success } = loaderData
  const [filters, setFilters] = useState<CafeFilters>({
    has_toilet: false,
    has_sockets: false,
    has_wifi: false,
    can_take_calls: false,
  })

  const displayedCafes = cafes.filter(
    (cafe) =>
      (!filters.has_toilet || cafe.has_toilet) &&
      (!filters.has_sockets || cafe.has_sockets) &&
      (!filters.has_wifi || cafe.has_wifi) &&
      (!filters.can_take_calls || cafe.can_take_calls)
  )

  return (
    <PageLayout isLoggedIn={isLoggedIn}>
      <article className="max-w-6xl mx-auto px-8">
        <h1 className="font-bold text-6xl mb-8">Find a Cafe</h1>
        {error ? (
          <Alert variant="destructive">
            <AlertCircleIcon />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}
        <SuccessToast success={success} />
        <Filters filters={filters} setFilters={setFilters} />
        <ItemGroup className="grid grid-cols-2 gap-4">
          {displayedCafes.map((cafe) => (
            <CafeCard key={cafe.id} is_admin={isAdmin} {...cafe} />
          ))}
        </ItemGroup>
      </article>
    </PageLayout>
  )
}

export type { CafeFilters }

import type { Route } from './+types/home'
import CafeCard from '~/components/CafeCard/CafeCard'
import { ItemGroup } from '~/components/ui/item'
import Filters from '~/components/Filters/Filters'
import { useState } from 'react'

export function meta({}: Route.MetaArgs) {
  return [
    { title: 'Find a Cafe | Cafe and Wifi' },
    { name: 'description', content: '' },
  ]
}

export async function loader() {
  const response = await fetch(`${process.env.FLASK_ADDR}/all`)
  const cafes = await response.json()
  return {
    cafes,
  }
}

interface CafeFilters {
  has_toilet: boolean
  has_sockets: boolean
  has_wifi: boolean
  can_take_calls: boolean
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const { cafes } = loaderData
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
    <article className="max-w-6xl mx-auto px-8">
      <h1 className="font-bold text-6xl mb-8">Find a Cafe</h1>
      <Filters filters={filters} setFilters={setFilters} />
      <ItemGroup className="grid grid-cols-2 gap-4">
        {displayedCafes.map((cafe) => (
          <CafeCard key={cafe.id} {...cafe} />
        ))}
      </ItemGroup>
    </article>
  )
}

export type { CafeFilters }

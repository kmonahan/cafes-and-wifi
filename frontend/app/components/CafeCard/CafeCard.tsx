import {
  Item,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemMedia,
  ItemTitle,
} from '~/components/ui/item'
import { CoffeeIcon } from '~/components/ui/icons/lucide-coffee'
import { ToiletIcon } from '~/components/ui/icons/lucide-toilet'
import { PlugIcon } from '~/components/ui/icons/lucide-plug'
import { WifiIcon } from '~/components/ui/icons/lucide-wifi'
import { PhoneCallIcon } from '~/components/ui/icons/lucide-phone-call'
import { Link, useFetcher } from 'react-router'
import { Button } from '~/components/ui/button'
import { PencilIcon, TrashIcon } from 'lucide-react'
import type {Cafe} from "~/types";

interface CafeCardProps extends Cafe {
  is_admin?: boolean;
}

function CafeCard({
  id,
  name,
  img_url,
  location,
  coffee_price,
  seats,
  has_toilet,
  has_sockets,
  has_wifi,
  can_take_calls,
  map_url,
  is_admin = false,
}: CafeCardProps) {
  const fetcher = useFetcher()
  return (
    <div>
      <Item variant="outline" asChild={true}>
        <a href={map_url}>
          <ItemMedia variant="image">
            {img_url ? (
              <img src={img_url} alt="" className="object-cover rounded-xl" />
            ) : null}
          </ItemMedia>
          <ItemTitle>{name}</ItemTitle>
          <ItemDescription className="grow-1">{location}</ItemDescription>
          <ItemContent>
            <CoffeeIcon aria-label="Price" size={20} /> {coffee_price}
          </ItemContent>
          <ItemFooter>
            {seats} seats
            {has_toilet ? (
              <ToiletIcon aria-label="Has toilet" size={24} />
            ) : null}
            {has_sockets ? (
              <PlugIcon aria-label="Has sockets" size={24} />
            ) : null}
            {has_wifi ? <WifiIcon aria-label="Has WiFi" size={24} /> : null}
            {can_take_calls ? (
              <PhoneCallIcon aria-label="Can take calls" size={24} />
            ) : null}
          </ItemFooter>
        </a>
      </Item>
      {is_admin ? (
        <div className="flex gap-2">
          <Button
            asChild={true}
            aria-label="Edit cafe"
            variant="secondary"
            size="icon"
          >
            <Link to={`/edit/${id}`}>
              <PencilIcon />
            </Link>
          </Button>
          <fetcher.Form method="post">
            <input type="hidden" value={id} name="id" />
            <Button
              type="submit"
              aria-label="Delete cafe"
              variant="secondary"
              size="icon"
            >
              <TrashIcon />
            </Button>
          </fetcher.Form>
        </div>
      ) : null}
    </div>
  )
}

export default CafeCard

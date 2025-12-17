export interface Cafe {
  id: number;
  name: string;
  img_url: string;
  location: string;
  coffee_price: string;
  seats: string;
  has_toilet?: boolean;
  has_sockets?: boolean;
  has_wifi?: boolean;
  can_take_calls?: boolean;
  map_url: string;
}

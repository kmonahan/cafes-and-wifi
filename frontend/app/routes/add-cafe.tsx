import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from '~/components/ui/field'
import { Input } from '~/components/ui/input'
import type { Route } from '../../.react-router/types/app/routes/+types/home'
import { Checkbox } from '~/components/ui/checkbox'
import { Button } from '~/components/ui/button'
import { Form } from 'react-router'

export function meta({}: Route.MetaArgs) {
  return [
    { title: 'Add a Cafe | Cafe and Wifi' },
    { name: 'description', content: '' },
  ]
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const response = await fetch(`${process.env.FLASK_ADDR}/add`, {
    method: 'post',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name: formData.get('name'),
      map_url: formData.get('map_url'),
      img_url: formData.get('img_url'),
      seats: formData.get('seats'),
      coffee_price: formData.get('coffee_price'),
      has_toilet: formData.get('has_toilet') ?? false,
      has_wifi: formData.get('has_wifi') ?? false,
      has_sockets: formData.get('has_sockets') ?? false,
      can_take_calls: formData.get('can_take_calls') ?? false,
    }),
  });
  return await response.json()
}

export default function AddCafe() {
  return (
    <article className="max-w-6xl mx-auto px-8">
      <h1 className="font-bold text-6xl mb-8">Add a Cafe</h1>
      <Form method="post">
        <FieldGroup className="mb-8">
          <Field>
            <FieldLabel htmlFor="cafe-name">Cafe Name</FieldLabel>
            <Input id="cafe-name" name="name" type="text" required />
          </Field>
          <Field>
            <FieldLabel htmlFor="map-url">Map URL</FieldLabel>
            <Input id="map-url" name="map_url" type="url" required />
          </Field>
          <Field>
            <FieldLabel htmlFor="image-url">Image URL</FieldLabel>
            <Input id="image-url" name="img_url" type="url" required />
          </Field>
          <Field>
            <FieldLabel htmlFor="location">Location</FieldLabel>
            <Input id="location" name="location" type="text" required />
          </Field>
          <Field>
            <FieldLabel htmlFor="coffee_price">Average Coffee Price</FieldLabel>
            <FieldDescription>Enter price in pounds sterling.</FieldDescription>
            <Input id="coffee_price" name="coffee_price" type="text" required />
          </Field>
          <Field>
            <FieldLabel htmlFor="seats">Number of Seats</FieldLabel>
            <Input id="seats" name="seats" type="text" required />
          </Field>
          <FieldSeparator />
          <FieldSet>
            <FieldLegend>Available amenities</FieldLegend>
            <FieldGroup className="gap-3">
              <Field orientation="horizontal">
                <Checkbox id="has_toilet" name="has_toilet" />
                <FieldLabel htmlFor="has_toilet" className="font-normal">
                  Restroom(s) available
                </FieldLabel>
              </Field>
              <Field orientation="horizontal">
                <Checkbox id="has_sockets" name="has_sockets" />
                <FieldLabel htmlFor="has_sockets" className="font-normal">
                  Power outlet(s) available
                </FieldLabel>
              </Field>
              <Field orientation="horizontal">
                <Checkbox id="has_wifi" name="has_wifi" />
                <FieldLabel htmlFor="has_wifi" className="font-normal">
                  Wifi available
                </FieldLabel>
              </Field>
              <Field orientation="horizontal">
                <Checkbox id="can_take_calls" name="can_take_calls" />
                <FieldLabel htmlFor="can_take_calls" className="font-normal">
                  Can take phone calls
                </FieldLabel>
              </Field>
            </FieldGroup>
          </FieldSet>
        </FieldGroup>
        <Button type="submit" size="lg">
          Submit
        </Button>
      </Form>
    </article>
  )
}

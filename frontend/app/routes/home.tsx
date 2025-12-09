import type {Route} from "./+types/home";
import CafeCard from "~/components/CafeCard/CafeCard";
import {ItemGroup} from "~/components/ui/item";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Find a Cafe | Cafe and Wifi" },
    { name: "description", content: "" },
  ];
}

export async function loader() {
  const response = await fetch(`${process.env.FLASK_ADDR}/all`)
  const cafes = await response.json();
  return {
    cafes
  }
}

export default function Home({loaderData}: Route.ComponentProps) {
  const {cafes} = loaderData;
  return (
    <article className="max-w-6xl mx-auto px-8">
      <h1 className="font-bold text-6xl mb-8">Find a Cafe</h1>
      <ItemGroup className="grid grid-cols-2 gap-4">
        {cafes.map(cafe => <CafeCard key={cafe.id} {...cafe} />)}
      </ItemGroup>
    </article>
  );
}

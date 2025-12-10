import {type JSX, useId} from "react";
import {ToggleGroup, ToggleGroupItem} from "~/components/ui/toggle-group";
import {ToiletIcon} from "~/components/ui/icons/lucide-toilet";
import {PlugIcon} from "~/components/ui/icons/lucide-plug";
import {PhoneCallIcon} from "~/components/ui/icons/lucide-phone-call";
import type {CafeFilters} from "~/routes/home";

interface FiltersProps {
  filters: CafeFilters;
  setFilters: (updatedFilters: CafeFilters) => void;
}

function Filters({filters, setFilters}: FiltersProps): JSX.Element {
  const id = useId();
  const selectedFilters = Object.entries(filters).filter(([_, value]) => !!value).map(([key, _]) => key);
  const handleValueChange = (newValue: string[]) => {
    const updatedFilters = {...filters};
    Object.keys(updatedFilters).forEach(key => {
      updatedFilters[key] = newValue.includes(key);
    });
    setFilters(updatedFilters);
  };
  return (<>
    <h2 id={id} className="sr-only">Filter cafes by amentity</h2>
    <ToggleGroup type="multiple" variant="outline" aria-labelledby={id} size="lg" className="mb-8" value={selectedFilters} onValueChange={handleValueChange}>
    <ToggleGroupItem value="has_toilet" aria-label="Toggle 'Has toilet' filter">
      <ToiletIcon /> Restrooms
    </ToggleGroupItem>
    <ToggleGroupItem value="has_sockets" aria-label="Toggle 'Has sockets' filter">
      <PlugIcon /> Outlets
    </ToggleGroupItem>
    <ToggleGroupItem value="has_wifi" aria-label="Toggle 'Has Wifi' filter">
      <PlugIcon /> Wifi
    </ToggleGroupItem>
    <ToggleGroupItem value="can_take_calls" aria-label="Toggle 'Can take calls' filter">
      <PhoneCallIcon /> Phone calls
    </ToggleGroupItem>
  </ToggleGroup>
  </>);
}

export default Filters;

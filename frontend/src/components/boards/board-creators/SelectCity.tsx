"use client";

import * as React from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,

  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cities as allCities } from "./countryData";
import ReactCountryFlag from "react-country-flag";
import LazyLoad from "../../LazyLoad";

interface CitySelectorProps {
  countryCode: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
  id?: string;
}

export function CitySelector({
  countryCode,
  value,
  onChange,
  disabled,
  className,
  id,
}: CitySelectorProps) {
  const [open, setOpen] = React.useState(false);

  const cities: string[] = React.useMemo(() => {
    return allCities[countryCode] || [];
  }, [countryCode]);

  const selectedCity = React.useMemo(() => {
    return cities.find((c) => c === value);
  }, [cities, value]);

  const handleSelect = (city: string) => {
    onChange(city === value ? "" : city);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen} modal={true}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn("w-[250px] justify-between", className)}
          disabled={disabled || cities.length === 0}
        >
          <div className="flex items-center gap-2">
            {countryCode && (
              <ReactCountryFlag
                countryCode={countryCode}
                svg
                className="text-lg"
              />
            )}
            <span className="truncate max-w-[150px]">
              {selectedCity || "Select city..."}
            </span>
          </div>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[250px] p-0">
        <Command>
          <CommandList>
            <CommandEmpty>No city found.</CommandEmpty>
            {cities.map((city) => (
              <CommandItem
                key={city}
                onSelect={() => handleSelect(city)}
                className="gap-2"
              >
                <Check
                  className={cn(
                    "h-4 w-4",
                    value === city ? "opacity-100" : "opacity-0"
                  )}
                />
                {countryCode && (
                  <LazyLoad>
                    <ReactCountryFlag
                      countryCode={countryCode}
                      svg
                      className="text-lg mr-2"
                    />
                  </LazyLoad>
                )}
                <span className="truncate max-w-[150px]">{city}</span>
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

export default CitySelector;

// src/components/CountrySelectorAdvanced.tsx

"use client";

import * as React from "react";
import { Check, ChevronsUpDown, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useIsMobile } from "@/hooks/useIsMobile";
import ReactCountryFlag from "react-country-flag";
import LazyLoad from "../../LazyLoad";
import { getAllCountriesAlphabetically } from "./countryData";

interface Country {
  name: string;
  isoCode: string;
}

const TOP_COUNTRIES_ISOS = ["US", "GB", "ES", "IN", "CN", "JP"];

interface CountrySelectorProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
  id?: string;
}

export function CountrySelectorAdvanced({
  value,
  onChange,
  className,
  id,
}: CountrySelectorProps) {
  const [open, setOpen] = React.useState(false);
  const isMobile = useIsMobile();

  const countries: Country[] = React.useMemo(
    () => getAllCountriesAlphabetically(),
    []
  );

  const { topCountries, otherCountries } = React.useMemo(() => {
    const topIsos = new Set(TOP_COUNTRIES_ISOS);
    const top: Country[] = [];
    const others: Country[] = [];
    for (const country of countries) {
      if (topIsos.has(country.isoCode)) {
        top.push(country);
      } else {
        others.push(country);
      }
    }
    top.sort(
      (a, b) =>
        TOP_COUNTRIES_ISOS.indexOf(a.isoCode) -
        TOP_COUNTRIES_ISOS.indexOf(b.isoCode)
    );
    return { topCountries: top, otherCountries: others };
  }, [countries]);

  const selectedCountry = React.useMemo(() => {
    return countries.find((c) => c.isoCode === value);
  }, [countries, value]);

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange("");
  };

  const handleSelect = (isoCode: string) => {
    onChange(isoCode);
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
          className={cn("w-[250px] justify-between pr-2", className)}
        >
          <div className="flex items-center gap-2 flex-1">
            {selectedCountry ? (
              <>
                <ReactCountryFlag
                  countryCode={selectedCountry.isoCode}
                  svg
                  className="text-lg"
                />
                <span className="truncate max-w-[150px]">
                  {selectedCountry.name}
                </span>
              </>
            ) : (
              "Select country..."
            )}
          </div>
          <div className="flex items-center">
            {selectedCountry && (
              <div
                role="button"
                onClick={handleClear}
                className="mr-2 opacity-50 hover:opacity-100 p-1 rounded-full hover:bg-muted"
                aria-label="Clear selection"
              >
                <X className="h-4 w-4" />
              </div>
            )}
            <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
          </div>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[250px] p-0">
        <Command>
          {!isMobile && (
            <CommandInput placeholder="Search country or code..." />
          )}
          <CommandList>
            <CommandEmpty>No country found.</CommandEmpty>
            <CommandGroup heading="Top Countries">
              {topCountries.map((country) => (
                <CountryCommandItem
                  key={country.isoCode}
                  country={country}
                  isSelected={value === country.isoCode}
                  onSelect={() => handleSelect(country.isoCode)}
                />
              ))}
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup heading="All Countries">
              {otherCountries.map((country) => (
                <CountryCommandItem
                  key={country.isoCode}
                  country={country}
                  isSelected={value === country.isoCode}
                  onSelect={() => handleSelect(country.isoCode)}
                />
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

const CountryCommandItem = ({
  country,
  isSelected,
  onSelect,
}: {
  country: Country;
  isSelected: boolean;
  onSelect: () => void;
}) => (
  <CommandItem onSelect={onSelect} className="gap-2">
    <Check
      className={cn("h-4 w-4", isSelected ? "opacity-100" : "opacity-0")}
    />
    <div className="flex items-center gap-2">
      <LazyLoad>
        <ReactCountryFlag
          countryCode={country.isoCode}
          svg
          className="text-lg"
        />
      </LazyLoad>
      <span className="truncate max-w-[150px]">{country.name}</span>
      <span className="text-xs text-muted-foreground">{country.isoCode}</span>
    </div>
  </CommandItem>
);

export default CountrySelectorAdvanced;

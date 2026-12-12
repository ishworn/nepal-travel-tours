"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { ChevronDown, Globe, X } from "lucide-react";
import { COUNTRIES, CountryOption, filterCountries, findCountryByName } from "@/data/countries";

interface CountryComboboxProps {
  id?: string;
  name?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  inputClassName?: string;
}

export function CountryCombobox({
  id = "country-select",
  name = "country",
  value,
  onChange,
  placeholder = "Type to search country (e.g. Nepal, USA, UK)...",
  inputClassName,
}: CountryComboboxProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selectedCountry = useMemo(() => findCountryByName(value), [value]);

  const rawQuery = useMemo(() => {
    return value.replace(/^[\u{1F1E6}-\u{1F1FF}]{2}\s*/u, "");
  }, [value]);

  const filteredCountries = useMemo(() => {
    return filterCountries(rawQuery);
  }, [rawQuery]);

  const activeIndex =
    highlightedIndex < filteredCountries.length ? highlightedIndex : 0;

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Scroll highlighted option into view
  useEffect(() => {
    if (!isOpen || !listRef.current) return;
    const item = listRef.current.children[activeIndex] as HTMLElement | undefined;
    if (item) {
      item.scrollIntoView({ block: "nearest" });
    }
  }, [activeIndex, isOpen]);

  const selectCountry = (country: CountryOption) => {
    onChange(`${country.flag} ${country.name}`);
    setHighlightedIndex(0);
    setIsOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange("");
    setHighlightedIndex(0);
    setIsOpen(true);
    inputRef.current?.focus();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
    setHighlightedIndex(0);
    if (!isOpen) setIsOpen(true);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        return;
      }
      setHighlightedIndex((prev) =>
        filteredCountries.length > 0 ? (prev + 1) % filteredCountries.length : 0
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        return;
      }
      setHighlightedIndex((prev) =>
        filteredCountries.length > 0
          ? (prev - 1 + filteredCountries.length) % filteredCountries.length
          : 0
      );
    } else if (e.key === "Enter") {
      if (isOpen && filteredCountries[activeIndex]) {
        e.preventDefault();
        selectCountry(filteredCountries[activeIndex]);
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  const baseInputClasses =
    inputClassName ||
    "w-full rounded-xl border border-stone-300 bg-stone-50 pl-10 pr-16 py-3 text-sm text-stone-900 placeholder:text-stone-400 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 transition-all";

  return (
    <div ref={containerRef} className="relative">
      {/* Left Flag or Globe Icon */}
      <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 flex items-center justify-center text-base leading-none">
        {selectedCountry ? (
          <span aria-hidden="true">{selectedCountry.flag}</span>
        ) : (
          <Globe className="h-4 w-4 text-stone-400" />
        )}
      </span>

      <input
        ref={inputRef}
        id={id}
        name={name}
        type="text"
        role="combobox"
        aria-expanded={isOpen}
        aria-controls={`${id}-listbox`}
        aria-autocomplete="list"
        autoComplete="off"
        value={rawQuery}
        onFocus={() => setIsOpen(true)}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className={baseInputClasses}
      />

      {/* Right Actions: Clear & Toggle */}
      <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
        {value && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear selected country"
            className="rounded-md p-1 text-stone-400 hover:bg-stone-200/70 hover:text-stone-700 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        <button
          type="button"
          tabIndex={-1}
          onClick={() => {
            setIsOpen((prev) => !prev);
            inputRef.current?.focus();
          }}
          aria-label="Toggle country list"
          className="rounded-md p-1 text-stone-400 hover:text-stone-700 transition-colors cursor-pointer"
        >
          <ChevronDown
            className={`h-4 w-4 transition-transform duration-150 ${isOpen ? "rotate-180" : ""}`}
          />
        </button>
      </div>

      {/* Dropdown Listbox */}
      {isOpen && (
        <ul
          ref={listRef}
          id={`${id}-listbox`}
          role="listbox"
          className="absolute z-50 mt-1.5 max-h-60 w-full overflow-y-auto rounded-xl border border-stone-200 bg-white py-1.5 text-sm text-stone-900 shadow-xl ring-1 ring-black/5"
        >
          {filteredCountries.length === 0 ? (
            <li className="px-4 py-3 text-xs text-stone-500">
              No matching country found ({COUNTRIES.length} countries available). You can keep your custom entry.
            </li>
          ) : (
            filteredCountries.map((country, idx) => {
              const isHighlighted = idx === activeIndex;
              const isSelected = selectedCountry?.code === country.code;

              return (
                <li
                  key={country.code}
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    selectCountry(country);
                  }}
                  className={`flex items-center justify-between px-3.5 py-2 cursor-pointer transition-colors ${
                    isHighlighted
                      ? "bg-orange-50 text-orange-900"
                      : isSelected
                      ? "bg-emerald-50 text-emerald-900 font-semibold"
                      : "hover:bg-stone-50"
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <span className="text-base leading-none" aria-hidden="true">
                      {country.flag}
                    </span>
                    <span className="truncate">{country.name}</span>
                  </span>
                  {country.aliases && country.aliases.length > 0 && (
                    <span className="ml-2 shrink-0 text-[11px] font-medium text-stone-400">
                      {country.aliases[0]}
                    </span>
                  )}
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}

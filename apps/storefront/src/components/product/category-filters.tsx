"use client";

import { useMemo, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const filterGroups = {
  brand: ["VelvetBox", "NoirCare", "LuxePlay"],
  intensity: ["Low", "Medium", "High"],
  material: ["Silicone", "ABS", "Glass"],
  waterproof: ["Yes", "No"],
  noise: ["Quiet", "Balanced", "Power"]
};

export function CategoryFilters() {
  const [selected, setSelected] = useState<string[]>([]);

  const toggleFilter = (value: string) => {
    setSelected((prev) => (prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]));
  };

  const selectedCount = useMemo(() => selected.length, [selected]);

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">
          <SlidersHorizontal className="mr-2 h-4 w-4" />
          Filters {selectedCount ? `(${selectedCount})` : ""}
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="space-y-6">
        <h2 className="text-lg font-semibold">Filter products</h2>
        <p className="text-xs text-muted-foreground">
          TODO: connect these filters to real attributes once feed/catalog fields are available.
        </p>
        <div className="space-y-2">
          <p className="text-sm font-medium">Price range</p>
          <div className="grid grid-cols-2 gap-2">
            <Input placeholder="Min" inputMode="numeric" />
            <Input placeholder="Max" inputMode="numeric" />
          </div>
        </div>
        {Object.entries(filterGroups).map(([group, values]) => (
          <div key={group} className="space-y-2">
            <p className="text-sm font-medium capitalize">{group}</p>
            <div className="flex flex-wrap gap-2">
              {values.map((value) => {
                const key = `${group}:${value}`;
                const active = selected.includes(key);
                return (
                  <button key={key} type="button" onClick={() => toggleFilter(key)}>
                    <Badge className={active ? "border-primary bg-primary text-primary-foreground" : "border-white/20 bg-white/10"}>
                      {value}
                    </Badge>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </SheetContent>
    </Sheet>
  );
}

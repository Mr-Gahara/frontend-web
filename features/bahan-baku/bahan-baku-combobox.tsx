"use client";
import { useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { BahanBakuComboboxProps } from "@/types/bahanBaku";

export function BahanBakuCombobox({
  value,
  onChange,
  onSatuanChange,
  bahanBakuList,
  isLoading,
  hasError,
  labelId,
}: BahanBakuComboboxProps) {
  const [open, setOpen] = useState(false);

  const selected = bahanBakuList.find((b) => b.id === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          aria-labelledby={labelId}
          className={cn(
            "w-full justify-between bg-white border-navy/20 text-navy h-[42px] focus:ring-1 focus:ring-navy",
            hasError && "border-rose-500",
            selected ? "font-bold" : "font-normal",
          )}
        >
          <span className={cn("truncate", !selected && "text-navy/50")}>
            {isLoading
              ? "Memuat bahan..."
              : selected
                ? `${selected.namaBahan} (${selected.satuan})`
                : "Pilih bahan..."}
          </span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[--radix-popover-trigger-width] p-0 border-navy/10"
        align="start"
      >
        <Command className="bg-white">
          <CommandInput
            placeholder="Cari bahan baku..."
            aria-label="Cari bahan baku"
            className="text-navy"
          />
          <CommandList>
            <CommandEmpty className="py-4 text-center text-isi text-navy/60 font-medium">
              Bahan tidak ditemukan.
            </CommandEmpty>
            <CommandGroup>
              {bahanBakuList.map((bb) => {
                const itemId = bb.id;

                return (
                  <CommandItem
                    key={itemId}
                    value={bb.namaBahan}
                    onSelect={() => {
                      onChange(itemId);
                      onSatuanChange(bb.satuan);
                      setOpen(false);
                    }}
                    className="cursor-pointer text-navy aria-selected:bg-navy/5 font-medium"
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4 text-sage",
                        String(value) === itemId ? "opacity-100" : "opacity-0",
                      )}
                    />
                    {bb.namaBahan}
                    <span className="ml-1 text-kecil text-navy/50 font-normal">
                      ({bb.satuan})
                    </span>
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
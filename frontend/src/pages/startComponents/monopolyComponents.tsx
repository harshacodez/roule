import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useStarterStore } from "@/stores/starterStore";
import { Settings2, Banknote, Gavel, Palmtree, Home, Layers } from "lucide-react";
import { cn } from "@/lib/utils";

export default function MonopolyGameSettingsPopover() {
  const store = useStarterStore();

  return (
    <Popover>
      <PopoverTrigger
        className={cn(
          "w-full rounded-xl border transition-all duration-200",
          "border-amber-500/25 bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent",
          "hover:border-amber-500/40 hover:from-amber-500/15 hover:shadow-[0_0_20px_-5px_rgba(245,158,11,0.15)]",
          "active:scale-[0.99]",
          "flex items-center justify-center gap-3 py-3.5 px-4 text-left"
        )}
      >
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/20 border border-amber-500/30">
          <Settings2 className="h-4 w-4 text-amber-400" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-400/90">
            Game rules
          </p>
          <p className="text-sm font-medium text-foreground truncate">
            Monopoly settings
          </p>
        </div>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        sideOffset={8}
        className={cn(
          "w-[min(92vw,340px)] p-0 overflow-hidden",
          "border-amber-500/20 bg-gradient-to-b from-card to-card/95",
          "shadow-xl ring-1 ring-amber-500/10"
        )}
      >
        {/* Header */}
        <div className="relative border-b border-amber-500/15 bg-gradient-to-r from-amber-500/10 to-transparent px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/20 border border-amber-500/25">
              <Settings2 className="h-4 w-4 text-amber-400" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-foreground">
                Monopoly settings
              </h3>
              <p className="text-[10px] text-muted-foreground">
                Configure rules before starting
              </p>
            </div>
          </div>
        </div>

        {/* Settings list */}
        <div className="space-y-0">
          {/* Money */}
          <SettingRow
            icon={<Banknote className="h-3.5 w-3.5 text-amber-400/80" />}
            label="Starting money"
          >
            <Select
              value={store.money.toString()}
              onValueChange={(v) => store.setMoney(Number(v))}
            >
              <SelectTrigger className="h-8 w-full min-w-[100px] border-amber-500/15 bg-amber-500/5 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[500, 1000, 1500, 2000, 2500, 3000, 3500, 4000].map((c) => (
                  <SelectItem key={c} value={c.toString()}>
                    ${c.toLocaleString()}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </SettingRow>

          <Divider />

          {/* Mortgage */}
          <SettingRow
            icon={<Home className="h-3.5 w-3.5 text-amber-400/80" />}
            label="Mortgage"
            description="Allow mortgaging properties"
          >
            <Switch
              checked={store.mortgage}
              onCheckedChange={store.setMortgage}
              className="data-[state=checked]:bg-amber-500"
            />
          </SettingRow>

          <Divider />

          {/* Auction */}
          <SettingRow
            icon={<Gavel className="h-3.5 w-3.5 text-amber-400/80" />}
            label="Auction"
            description="Allow auctions when passing on a property"
          >
            <Switch
              checked={store.auction}
              onCheckedChange={store.setAuction}
              className="data-[state=checked]:bg-amber-500"
            />
          </SettingRow>

          <Divider />

          {/* Even build */}
          <SettingRow
            icon={<Layers className="h-3.5 w-3.5 text-amber-400/80" />}
            label="Even build"
            description="Build one house per property in a set before adding more"
          >
            <Switch
              checked={store.evenBuild}
              onCheckedChange={store.setEvenBuild}
              className="data-[state=checked]:bg-amber-500"
            />
          </SettingRow>

          <Divider />

          {/* Vacation cash */}
          <SettingRow
            icon={<Palmtree className="h-3.5 w-3.5 text-amber-400/80" />}
            label="Vacation cash"
            description="Taxes & fines go to the vacation pot"
          >
            <Switch
              checked={store.holidayCash}
              onCheckedChange={store.setHolidayCash}
              className="data-[state=checked]:bg-amber-500"
            />
          </SettingRow>
        </div>

        {/* Footer accent */}
        <div className="h-1 bg-gradient-to-r from-amber-500/30 via-amber-500/10 to-transparent" />
      </PopoverContent>
    </Popover>
  );
}

function SettingRow({
  icon,
  label,
  description,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 px-4 py-3 hover:bg-amber-500/5 transition-colors">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/10 border border-amber-500/15">
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-foreground">{label}</p>
        {description && (
          <p className="text-[10px] text-muted-foreground mt-0.5">{description}</p>
        )}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function Divider() {
  return (
    <div className="mx-4 border-t border-amber-500/10" />
  );
}

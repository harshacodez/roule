import BackBtn from "@/components/BackBtn";
import { BugReportDialog } from "@/components/BugReportDialog";
import Dice from "@/components/boards/board-components/DiceComponent";
import type { DiceProps } from "@/components/boards/board-components/dice/types";
import GamePiece from "@/components/GamePiece";
import {
  DICE_OPTIONS,
  LUDO_THEME_OPTIONS,
  MONOPOLY_THEME_OPTIONS,
  TOKEN_OPTIONS,
  UNO_DECK_OPTIONS,
} from "@/components/CustomizationDialog";
import type { CustomizationOption } from "@/components/CustomizationDialog";
import type { PieceType } from "@/components/pieces/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Bug, Dices, Gamepad2, Layers, Palette, Sparkles } from "lucide-react";
import { useCallback, type ComponentType } from "react";

const SECTIONS = [
  { id: "tools", label: "Tools" },
  { id: "dice", label: "Dice" },
  { id: "ludo", label: "Ludo boards" },
  { id: "tycoon", label: "Tycoon themes" },
  { id: "tokens", label: "Tokens" },
  { id: "uno", label: "Crazy 8s" },
] as const;

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function SectionTitle({
  icon: Icon,
  title,
  description,
}: {
  icon: ComponentType<{ className?: string }>;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-muted/50">
          <Icon className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">{title}</h2>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
    </div>
  );
}

function UnoThumb({ option }: { option: CustomizationOption }) {
  const thumb = option.thumbnail ?? "";
  const isVideo = /\.(mp4|webm)$/i.test(thumb);

  return (
    <Card className="group overflow-hidden border-border/80 bg-card shadow-sm transition-shadow hover:shadow-md">
      <div className="relative aspect-[3/4] bg-muted">
        {isVideo ? (
          <video
            src={thumb}
            className="h-full w-full object-cover"
            muted
            playsInline
            loop
            autoPlay
            aria-label={option.title}
          />
        ) : (
          <img src={thumb} alt="" className="h-full w-full object-cover" loading="lazy" />
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
      </div>
      <CardFooter className="flex flex-col items-start gap-0.5 border-t border-border/60 bg-card px-3 py-3">
        <span className="font-medium text-foreground">{option.title}</span>
        <span className="line-clamp-2 text-xs text-muted-foreground">{option.description}</span>
      </CardFooter>
    </Card>
  );
}

export default function TesterPage() {
  const nav = useCallback((id: string) => () => scrollToId(id), []);

  return (
    <div className="min-h-[100dvh] bg-background text-foreground">
      <header className="sticky top-0 z-50 border-b border-border/80 bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <BackBtn />
              <div className="flex items-center gap-2">
                <Palette className="h-5 w-5 text-primary" />
                <h1 className="text-lg font-semibold tracking-tight">Catalog preview</h1>
              </div>
              <Badge variant="secondary" className="font-normal">
                Development
              </Badge>
            </div>
          </div>
          <nav
            className="flex flex-wrap gap-2"
            aria-label="Catalog sections"
          >
            {SECTIONS.map((s) => (
              <Button
                key={s.id}
                type="button"
                variant="outline"
                size="sm"
                className="h-8 rounded-full border-border/80 bg-muted/30 text-xs font-medium hover:bg-muted"
                onClick={nav(s.id)}
              >
                {s.label}
              </Button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-16 px-4 py-10 pb-24">
        {/* Tools */}
        <section id="tools" className="scroll-mt-36">
          <SectionTitle
            icon={Bug}
            title="Bug report"
            description="Same modal as checkout and in-game — quick access while previewing assets."
          />
          <Card className="max-w-md border-border bg-card shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Open report dialog</CardTitle>
            </CardHeader>
            <CardContent>
              <BugReportDialog concise={false} triggerClassName="w-full justify-center" />
            </CardContent>
          </Card>
        </section>

        <Separator className="opacity-60" />

        {/* Dice */}
        <section id="dice" className="scroll-mt-36">
          <SectionTitle
            icon={Dices}
            title="Dice skins"
            description="Live 3D previews — same Zdog dice as the store and tables."
          />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {DICE_OPTIONS.map((d) => {
              const texture =
                d.id === "default" ? undefined : (d.id as DiceProps["texture"]);
              return (
                <Card
                  key={d.id}
                  className="overflow-hidden border-border/80 bg-card shadow-sm transition-shadow hover:shadow-md"
                >
                  <CardContent className="flex aspect-square flex-col items-center justify-center gap-2 p-4">
                    <div className="flex h-[120px] w-[120px] items-center justify-center">
                      <Dice
                        defaultValue={5}
                        size={112}
                        texture={texture}
                        disabled
                        disabledDisplay
                        chromeless
                        autoRotate
                        autoRotateSpeed={0.01}
                        zoomMultiplier={1.35}
                        className="!shadow-none"
                      />
                    </div>
                  </CardContent>
                  <CardFooter className="flex flex-col items-start border-t border-border/60 bg-muted/20 px-3 py-3">
                    <span className="font-medium">{d.title}</span>
                    <span className="text-xs text-muted-foreground">{d.description}</span>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        </section>

        <Separator className="opacity-60" />

        {/* Ludo */}
        <section id="ludo" className="scroll-mt-36">
          <SectionTitle
            icon={Gamepad2}
            title="Ludo boards"
            description="Thumbnails and preview videos from /themes/ludo."
          />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {LUDO_THEME_OPTIONS.map((theme) => (
              <Card
                key={theme.id}
                className="overflow-hidden border-border/80 bg-card shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="relative aspect-video bg-muted">
                  {theme.previewMedia && theme.mediaType === "video" ? (
                    <video
                      src={theme.previewMedia}
                      poster={theme.thumbnail}
                      className="h-full w-full object-cover"
                      muted
                      playsInline
                      loop
                      autoPlay
                      preload="metadata"
                    />
                  ) : theme.thumbnail ? (
                    <img
                      src={theme.thumbnail}
                      alt=""
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  ) : null}
                </div>
                <CardFooter className="flex flex-col items-start gap-0.5 border-t border-border/60 px-3 py-3">
                  <span className="font-medium">{theme.title}</span>
                  <span className="line-clamp-2 text-xs text-muted-foreground">{theme.description}</span>
                </CardFooter>
              </Card>
            ))}
          </div>
        </section>

        <Separator className="opacity-60" />

        {/* Tycoon */}
        <section id="tycoon" className="scroll-mt-36">
          <SectionTitle
            icon={Layers}
            title="Tycoon board themes"
            description="Board art and preview stills — matches store / customization."
          />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {MONOPOLY_THEME_OPTIONS.map((theme) => (
              <Card
                key={theme.id}
                className="overflow-hidden border-border/80 bg-card shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="relative aspect-video overflow-hidden bg-muted">
                  {theme.thumbnail ? (
                    <img
                      src={theme.thumbnail}
                      alt=""
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  ) : null}
                </div>
                <CardFooter className="flex flex-col items-start gap-0.5 border-t border-border/60 px-3 py-3">
                  <span className="font-medium">{theme.title}</span>
                  <span className="line-clamp-2 text-xs text-muted-foreground">{theme.description}</span>
                </CardFooter>
              </Card>
            ))}
          </div>
        </section>

        <Separator className="opacity-60" />

        {/* Tokens */}
        <section id="tokens" className="scroll-mt-36">
          <SectionTitle
            icon={Sparkles}
            title="Ludo tokens"
            description="Pieces used on the board — free and premium."
          />
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
            {TOKEN_OPTIONS.map((t) => (
              <Card
                key={t.id}
                className="overflow-hidden border-border/80 bg-card shadow-sm transition-shadow hover:shadow-md"
              >
                <CardContent className="flex aspect-square flex-col items-center justify-center gap-2 p-3">
                  <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-muted/50">
                    <GamePiece piece={t.id as PieceType} color="#e63946" size={52} />
                  </div>
                </CardContent>
                <CardFooter className="border-t border-border/60 bg-muted/20 px-2 py-2 text-center">
                  <span className="w-full truncate text-xs font-medium">{t.title}</span>
                </CardFooter>
              </Card>
            ))}
          </div>
        </section>

        <Separator className="opacity-60" />

        {/* Uno */}
        <section id="uno" className="scroll-mt-36">
          <SectionTitle
            icon={Layers}
            title="Crazy 8s decks"
            description="Deck thumbnails (video) from /themes/uno."
          />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {UNO_DECK_OPTIONS.map((deck) => (
              <UnoThumb key={deck.id} option={deck} />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}


import { memo } from 'react'
import type { MonopolyCornerThemeStyle } from '@/components/boards/board-components/monopoly/themes/types'

interface CornerProps {
  dirn: string;
  icon?: string;
  imagePath?: string;
  name: string;
  editor?: boolean;
  /** Themed style for this corner (GO, Vacation, Go to jail). Jail is never passed — it uses JailCornerCard. */
  cornerStyle?: MonopolyCornerThemeStyle | null;
  /** When name is "Vacation", show the vacation cash pot amount on the card. */
  vacationCash?: number;
}

function CornerCard({
  dirn,
  icon,
  imagePath,
  name,
  editor,
  cornerStyle,
  vacationCash,
}: CornerProps) {
  const isGoCard = name === 'GO'
  // Default (classic) styles when no theme
  const dotPattern = `url("data:image/svg+xml,%3Csvg width='16' height='16' viewBox='0 0 16 16' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='2' cy='2' r='1' fill='rgba(255,255,255,0.03)'/%3E%3C/svg%3E")`;
  const noiseTexture = `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.7' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.15'/%3E%3C/svg%3E")`;

  const background = cornerStyle?.background ?? `
    ${dotPattern},
    ${noiseTexture},
    linear-gradient(145deg, #1e1e24 0%, #16161a 50%, #121215 100%)
  `;
  // Solid base layer so rounded corners never show a transparent/gap (avoids square void in corner)
  const backgroundWithFallback = `${background}, #0d0d0f`;
  const boxShadow = cornerStyle?.boxShadow ?? `
    inset 0 1px 1px rgba(255,255,255,0.05),
    inset 0 -2px 4px rgba(0,0,0,0.4),
    0 2px 8px rgba(0,0,0,0.4),
    0 0 0 1px rgba(255,255,255,0.03)
  `;
  const border = cornerStyle?.border ?? '1px solid rgba(255,255,255,0.04)';
  const labelColor = cornerStyle?.labelColor ?? '#e5e5e5';

  return (
    <>
      <div
        card-name={name}
        className={`${
          editor
            ? "h-full w-full max-w-[120px] max-h-[120px]"
            : "h-[15%] w-[15%]"
        } absolute !rounded-md overflow-hidden ${
          dirn == "tl"
            ? "left-0 top-0"
            : dirn == "tr"
            ? "top-0 right-0"
            : dirn == "bl"
            ? "bottom-0 left-0"
            : dirn == "br"
            ? "bottom-0 right-0"
            : ""
        } flex flex-col justify-center items-center corner-card corner-card-${dirn} group`}
        style={{
          boxShadow,
          border,
        }}
      >
        <span
          aria-hidden
          className="monopoly-token-midpoint pointer-events-none absolute left-1/2 top-1/2 z-[6] -translate-x-1/2 -translate-y-1/2 w-px h-px overflow-hidden opacity-0"
        />
        {/* Background on a full-bleed rectangle (no radius) so it always paints; parent clips to rounded shape */}
        <div
          className="absolute z-0"
          style={{
            inset: '-2px',
            background: backgroundWithFallback,
            backgroundOrigin: 'padding-box',
            backgroundClip: 'padding-box',
            backgroundSize: '100% 100%',
            backgroundRepeat: 'no-repeat',
            backgroundPosition: '0 0',
          }}
          aria-hidden
        />
        {/* Animated shine sweep on hover */}
        <div 
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none overflow-hidden rounded-md z-[2]"
        >
          <div 
            className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out"
            style={{
              background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.06) 50%, transparent 100%)',
            }}
          />
        </div>

        {/* Content area: absolute inset-0 so it always has the full card size; flex column so image can grow */}
        <div className="absolute inset-0 flex flex-col justify-between items-center z-10">
          {imagePath ? (
            <div className="flex-1 min-h-0 w-full flex items-center justify-center p-[6%]">
              <img
                src={imagePath}
                alt={name}
                className={`max-w-full max-h-full object-contain ${isGoCard ? '' : 'transition-transform duration-200 group-hover:scale-105'}`}
                style={{
                  filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.5))',
                  // Keep GO corner on a stable composited layer to prevent paint flicker.
                  ...(isGoCard ? { transform: 'translateZ(0)', backfaceVisibility: 'hidden', willChange: 'auto' } : {}),
                }}
                draggable={false}
                loading={isGoCard ? 'eager' : 'lazy'}
                decoding={isGoCard ? 'sync' : 'async'}
              />
            </div>
          ) : (
            <div className="flex-1 min-h-0 flex items-center justify-center">
              <h1 className="text-2xl">{icon}</h1>
            </div>
          )}
          {name === "GO" ? null : (
            <h1 className="saira flex-shrink-0 font-semibold uppercase leading-none text-[8px] sm:text-[11px] md:text-sm text-center pb-[8%]" style={{ color: labelColor }}>
              {name}
            </h1>
          )}

          {/* Vacation cash pot — only on Vacation corner */}
          {name === 'Vacation' && vacationCash != null && vacationCash >= 0 && (
            <div
              className="flex-shrink-0 mt-0.5 flex items-center justify-center gap-0.5 rounded-full px-2 py-0.5 min-w-[3rem]"
              style={{
                background: 'linear-gradient(135deg, rgba(255,215,0,0.25) 0%, rgba(255,180,0,0.2) 100%)',
                border: '1px solid rgba(255,215,0,0.4)',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.15), 0 1px 2px rgba(0,0,0,0.2)',
              }}
            >
              <span className="text-[10px] sm:text-xs font-bold tabular-nums" style={{ color: 'rgba(255,235,200,0.98)' }}>
                ${vacationCash.toLocaleString()}
              </span>
            </div>
          )}
        </div>

        {/* Subtle edge highlight */}
        <div className="absolute inset-0 rounded-md pointer-events-none border border-white/[0.04] z-[3]" />
      </div>
    </>
  );
}

export default memo(CornerCard)

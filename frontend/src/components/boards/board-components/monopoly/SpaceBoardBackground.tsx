import { memo } from 'react'

/**
 * Space theme board background — solar system only: Sun at center, orbiting planets, Moon, vignette.
 * No tech effects (radar, scan lines, grid, etc.). Just space + starfield + planets.
 */
const SpaceBoardBackground = memo(function SpaceBoardBackground() {
  // Planet colors (solar system)
  const planets = {
    venus: { bg: 'radial-gradient(circle at 35% 35%, rgba(255, 230, 180, 0.95) 0%, rgba(220, 190, 130, 0.98) 100%)', glow: 'rgba(240, 210, 150, 0.75)', ring: 'rgba(220, 200, 140, 0.5)' },
    earth: { bg: 'radial-gradient(circle at 35% 35%, rgba(100, 180, 220, 0.95) 0%, rgba(40, 100, 160, 0.98) 100%)', glow: 'rgba(80, 160, 220, 0.7)', ring: 'rgba(60, 140, 200, 0.55)' },
    mars: { bg: 'radial-gradient(circle at 35% 35%, rgba(220, 120, 80, 0.95) 0%, rgba(180, 70, 50, 0.98) 100%)', glow: 'rgba(200, 100, 70, 0.8)', ring: 'rgba(180, 80, 55, 0.55)' },
  }
  const moonGrey = 'rgba(180, 175, 170, 0.85)'

  // Dense starfield (many small stars) — SVG pattern
  const starfieldSvg = `url("data:image/svg+xml,%3Csvg viewBox='0 0 800 800' xmlns='http://www.w3.org/2000/svg'%3E%3Cdefs%3E%3Cpattern id='stars' width='100' height='100' patternUnits='userSpaceOnUse'%3E%3Ccircle cx='10' cy='15' r='0.4' fill='white' opacity='0.9'/%3E%3Ccircle cx='45' cy='8' r='0.3' fill='white' opacity='0.7'/%3E%3Ccircle cx='80' cy='40' r='0.5' fill='white' opacity='0.95'/%3E%3Ccircle cx='22' cy='60' r='0.35' fill='white' opacity='0.8'/%3E%3Ccircle cx='67' cy='72' r='0.4' fill='white' opacity='0.85'/%3E%3Ccircle cx='5' cy='88' r='0.3' fill='white' opacity='0.6'/%3E%3Ccircle cx='55' cy='35' r='0.25' fill='white' opacity='0.5'/%3E%3Ccircle cx='90' cy='90' r='0.4' fill='white' opacity='0.75'/%3E%3C/pattern%3E%3C/defs%3E%3Crect width='100%25' height='100%25' fill='url(%23stars)'/%3E%3C/svg%3E")`

  return (
    <>
      {/* Base deep space gradient — slightly richer midtones */}
      <div
        className="absolute inset-0 rounded-[inherit] pointer-events-none z-0"
        style={{
          background: `
            linear-gradient(165deg, #040208 0%, #0c0718 28%, #120c24 55%, #060310 100%)
          `,
        }}
      />

      {/* Nebula — solar system tones: Neptune blue, Mars dust, Uranus cyan, Jupiter warmth */}
      <div
        className="absolute inset-0 rounded-[inherit] pointer-events-none z-[1] animate-space-nebula-drift"
        style={{
          opacity: 0.92,
          background: `
            radial-gradient(ellipse 70% 70% at 15% 20%, rgba(50, 90, 180, 0.5) 0%, transparent 48%),
            radial-gradient(ellipse 50% 50% at 85% 15%, rgba(180, 80, 55, 0.35) 0%, transparent 50%),
            radial-gradient(ellipse 60% 60% at 50% 85%, rgba(120, 200, 210, 0.4) 0%, transparent 50%),
            radial-gradient(ellipse 40% 40% at 80% 70%, rgba(220, 190, 130, 0.3) 0%, transparent 45%)
          `,
        }}
      />

      {/* Orbital system — visible rings + planets */}
      <div
        className="absolute pointer-events-none z-[2]"
        style={{
          left: '50%',
          top: '50%',
          width: '80%',
          height: '80%',
          marginLeft: '-40%',
          marginTop: '-40%',
          transformOrigin: '50% 50%',
        }}
      >
        {/* Ring + Mars (outer, slow) */}
        <div className="absolute left-1/2 top-1/2 w-full h-full animate-space-orbit-slow" style={{ marginLeft: '-50%', marginTop: '-50%', transformOrigin: '50% 50%' }}>
          <div className="absolute inset-0 rounded-full" style={{ border: `1px solid ${planets.mars.ring}`, boxShadow: `0 0 28px ${planets.mars.glow}, inset 0 0 15px rgba(180, 80, 55, 0.1)` }} />
          <div style={{ position: 'absolute', left: '50%', top: '0%', transform: 'translate(-50%, -50%)' }}>
            <div className="rounded-full" style={{ width: 28, height: 28, background: planets.mars.bg, boxShadow: `0 0 40px ${planets.mars.glow}, 0 0 80px rgba(200, 100, 70, 0.5), inset -3px -3px 8px rgba(0,0,0,0.25)` }} />
          </div>
        </div>
        {/* Ring + Earth (medium) */}
        <div className="absolute left-1/2 top-1/2 w-full h-full animate-space-orbit-medium" style={{ marginLeft: '-50%', marginTop: '-50%', transformOrigin: '50% 50%' }}>
          <div className="absolute rounded-full" style={{ inset: '10%', border: `1px solid ${planets.earth.ring}`, boxShadow: `0 0 26px ${planets.earth.glow}, inset 0 0 12px rgba(60, 140, 200, 0.12)` }} />
          <div style={{ position: 'absolute', left: '50%', top: '8%', transform: 'translate(-50%, -50%)' }}>
            <div className="rounded-full" style={{ width: 20, height: 20, background: planets.earth.bg, boxShadow: `0 0 35px ${planets.earth.glow}, 0 0 70px rgba(80, 160, 220, 0.45), inset -2px -2px 6px rgba(0,0,0,0.2)` }} />
          </div>
        </div>
        {/* Ring + Venus (inner, reverse) */}
        <div className="absolute left-1/2 top-1/2 w-full h-full animate-space-orbit-reverse" style={{ marginLeft: '-50%', marginTop: '-50%', transformOrigin: '50% 50%' }}>
          <div className="absolute rounded-full" style={{ inset: '18%', border: `1px solid ${planets.venus.ring}`, boxShadow: `0 0 22px ${planets.venus.glow}` }} />
          <div style={{ position: 'absolute', left: '50%', top: '18%', transform: 'translate(-50%, -50%)' }}>
            <div className="rounded-full" style={{ width: 14, height: 14, background: planets.venus.bg, boxShadow: `0 0 28px ${planets.venus.glow}, 0 0 55px rgba(240, 210, 150, 0.6)` }} />
          </div>
        </div>
      </div>

      {/* Dense starfield layer */}
      <div
        className="absolute inset-0 rounded-[inherit] pointer-events-none z-[2]"
        style={{
          backgroundImage: starfieldSvg,
          backgroundSize: 'cover',
          opacity: 0.95,
        }}
      />

      {/* Brighter stars (scattered, larger) — some with subtle twinkle */}
      <div className="absolute inset-0 rounded-[inherit] pointer-events-none z-[3]" aria-hidden>
        {[
          { left: '8%', top: '12%', size: 2.5, opacity: 1, twinkle: true },
          { left: '25%', top: '6%', size: 2, opacity: 0.95, twinkle: false },
          { left: '75%', top: '10%', size: 2.5, opacity: 0.98, twinkle: true },
          { left: '92%', top: '22%', size: 1.5, opacity: 0.9, twinkle: false },
          { left: '15%', top: '45%', size: 2, opacity: 0.9, twinkle: true },
          { left: '88%', top: '55%', size: 2.5, opacity: 0.98, twinkle: false },
          { left: '50%', top: '8%', size: 1.5, opacity: 0.88, twinkle: true },
          { left: '6%', top: '75%', size: 2.5, opacity: 0.95, twinkle: true },
          { left: '94%', top: '82%', size: 2, opacity: 0.9, twinkle: false },
          { left: '55%', top: '92%', size: 1.5, opacity: 0.88, twinkle: true },
          { left: '35%', top: '88%', size: 2.5, opacity: 0.98, twinkle: false },
        ].map((star, i) => (
          <div
            key={i}
            className={`absolute rounded-full bg-white ${
              star.twinkle
                ? i % 3 === 0
                  ? 'animate-space-star-twinkle'
                  : i % 3 === 1
                    ? 'animate-space-star-twinkle-delay-1'
                    : 'animate-space-star-twinkle-delay-2'
                : ''
            }`}
            style={{
              left: star.left,
              top: star.top,
              width: star.size,
              height: star.size,
              opacity: star.opacity,
              boxShadow: `0 0 ${star.size * 3}px white, 0 0 ${star.size * 6}px rgba(200, 220, 255, 0.65)`,
            }}
          />
        ))}
      </div>

      {/* Moon (top-left) — grey lunar surface */}
      <div
        className="absolute pointer-events-none z-[2] animate-space-moon-pulse"
        style={{
          left: '-4%',
          top: '-2%',
          width: '22%',
          aspectRatio: '1',
          background: `
            radial-gradient(circle at 35% 35%, rgba(200, 195, 190, 0.5) 0%, rgba(140, 135, 130, 0.75) 40%, transparent 70%)
          `,
          borderRadius: '50%',
          boxShadow: `0 0 70px ${moonGrey}, 0 0 40px rgba(160, 155, 150, 0.35)`,
        }}
      />

      {/* Sun — center of the solar system (visible disc + corona) */}
      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-[2]"
        style={{ width: '22%', aspectRatio: '1', minWidth: 48, minHeight: 48 }}
        aria-hidden
      >
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background: 'radial-gradient(circle at 50% 50%, rgba(255,255,240,0.98) 0%, rgba(255,245,200,0.95) 25%, rgba(255,230,160,0.9) 50%, rgba(255,200,100,0.6) 75%, transparent 100%)',
            boxShadow: '0 0 40px rgba(255,240,180,0.9), 0 0 80px rgba(255,220,140,0.6), 0 0 120px rgba(255,200,100,0.4), inset 0 0 30px rgba(255,255,255,0.3)',
          }}
        />
        <div
          className="absolute rounded-full animate-space-lens-pulse"
          style={{
            left: '-50%', top: '-50%', width: '200%', height: '200%',
            background: 'radial-gradient(circle at 50% 50%, rgba(255,230,180,0.35) 0%, rgba(255,210,140,0.15) 30%, transparent 55%)',
          }}
        />
      </div>


      {/* Soft vignette */}
      <div
        className="absolute inset-0 rounded-[inherit] pointer-events-none z-[4]"
        style={{
          background: `
            radial-gradient(ellipse 90% 90% at 50% 50%, transparent 55%, rgba(0, 0, 0, 0.5) 100%)
          `,
        }}
      />
    </>
  )
})

export default SpaceBoardBackground

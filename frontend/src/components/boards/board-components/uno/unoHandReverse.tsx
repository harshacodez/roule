import { memo } from "react"
import type { ThemeName } from "./themes/front"
import ReverseCard from "./reverseCard"

export default memo(function UnoHandReverse({
  handLength,
  coverImg,
  theme = 'classic',
}: {
  handLength: number
  coverImg?: string
  theme?: ThemeName
}) {
  // Spiral fanning parameters
  const SPIRAL_RADIUS = 45; // How far cards spread from center
  const ROTATION_SPREAD = 120; // Total degrees of spiral spread

  return (
    <div className="relative w-[120px] h-[120px]">
      {Array.from({ length: handLength }).map((_, index) => {
        // Calculate spiral position
        const progress = handLength > 1 ? index / (handLength - 1) : 0;
        const angle = (progress - 0.5) * ROTATION_SPREAD; // Center the spiral

        // Convert to radians for math functions
        const angleRad = (angle * Math.PI) / 180;

        // Calculate position along spiral
        const spiralRadius = SPIRAL_RADIUS * (0.3 + progress * 0.7); // Start smaller, grow outward
        const translateX = Math.sin(angleRad) * spiralRadius;
        const translateY = -Math.cos(angleRad) * spiralRadius * 0.6; // Flatten vertically

        // Card rotation follows the spiral direction
        const cardRotation = angle * 0.8; // Slightly less rotation than position angle

        return (
          <div
            key={index}
            className="absolute"
            style={{
              left: "50%",
              top: "50%",
              width: "40px",
              aspectRatio: "0.7",
              transformOrigin: "center center",
              transform: `
                translateX(calc(-50% + ${translateX}px))
                translateY(calc(-50% + ${translateY}px))
                rotate(${cardRotation}deg)
              `,
              zIndex: index,
            }}
          >
            <div className="w-full h-full">
              <ReverseCard coverImg={coverImg} theme={theme} />
            </div>
          </div>
        );
      })}
    </div>
  );
})

import type { ReverseCardThemeProps } from './types'

const BauhausBackBlob = () => {
  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden">
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full"
        preserveAspectRatio="none"
      >

        {/* white background */}
        <rect width="100" height="100" fill="#ffffff"/>

        {/* thick outer frame */}
        <rect
          x="3"
          y="3"
          width="94"
          height="94"
          fill="none"
          stroke="#202124"
          strokeWidth="2"
        />

        {/* bauhaus geometry */}

        {/* red block */}
        <rect x="10" y="10" width="30" height="30" fill="#D93025"/>

        {/* blue circle */}
        <circle cx="70" cy="30" r="15" fill="#1A73E8"/>

        {/* yellow bar */}
        <rect x="15" y="70" width="60" height="10" fill="#F9AB00"/>

        {/* green vertical */}
        <rect x="75" y="50" width="10" height="30" fill="#1E8E3E"/>

        {/* center ring */}
        <circle
          cx="50"
          cy="50"
          r="18"
          fill="none"
          stroke="#202124"
          strokeWidth="3"
        />

        {/* inner ring */}
        <circle
          cx="50"
          cy="50"
          r="10"
          fill="none"
          stroke="#202124"
          strokeWidth="2"
        />

      </svg>
    </div>
  )
}

export default function MinimalReverse({ className, coverImg, styles, logoFilterStyle }: ReverseCardThemeProps) {
  return (
    <div
      className={`aspect-[0.7] w-full hover:scale-105 ease-in transition-all duration-100 cursor-pointer rounded-lg relative overflow-hidden ${styles.border} ${styles.bg} ${className ?? ''}`}
      style={styles.extra}
    >
      {coverImg && (
        <img
          src={coverImg}
          alt="cover"
          className="w-full h-full object-cover absolute inset-0 opacity-40 mix-blend-multiply z-[1]"
        />
      )}

      <BauhausBackBlob />

      <div className="absolute inset-x-0 bottom-2 flex justify-center z-20 pointer-events-none">
        <img
          src="/roulelogo.webp"
          alt="roule.io"
          className="max-h-[26px] aspect-square object-contain"
          style={logoFilterStyle}
        />
      </div>
    </div>
  )
}
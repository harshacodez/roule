import type { ReverseCardThemeProps } from './types'

export default function ClassicReverse({ className, coverImg, styles, logoFilterStyle }: ReverseCardThemeProps) {
  return (
    <div
      className={`aspect-[0.7] w-full hover:scale-105 ease-in transition-all duration-100 cursor-pointer rounded-lg relative overflow-hidden shadow-lg ${styles.border} ${styles.bg} ${className}`}
    >
      <div className={`absolute inset-0 ${styles.pattern}`} />
      <div className="flex flex-col justify-center items-center h-full relative z-10">
        {coverImg && <img src={coverImg} alt="cover" className="w-full h-full object-cover absolute inset-0" />}
        <img src="/roulelogo.webp" alt="roule.io" className="max-h-[32px] aspect-square object-contain" style={logoFilterStyle} />
      </div>
    </div>
  )
}


import type { ReverseCardThemeProps } from './types'

export default function FallbackReverse({ className, coverImg }: ReverseCardThemeProps) {
  return (
    <div className={`aspect-[0.7] w-full hover:scale-105 ease-in transition-all duration-100 cursor-pointer rounded-lg relative overflow-hidden shadow-lg border-2 border-gray-600 bg-gray-800 ${className}`}>
      <div className="flex flex-col justify-center items-center h-full relative z-10">
        {coverImg && <img src={coverImg} alt="cover" className="w-full h-full object-cover absolute inset-0" />}
        <img src="/roulelogo.webp" alt="roule.io" className="max-h-[32px] aspect-square object-contain brightness-0 invert opacity-50" />
      </div>
    </div>
  )
}


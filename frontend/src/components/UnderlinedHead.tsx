export default function UnderlinedHead({ title }: { title: string }) {
  return (
    <>
      <span className="text-3xl font-bold flex items-center gap-x-3 w-fit relative pb-1">
        {title}
        <span className="absolute bottom-0 left-0 w-full h-[3px] bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 rounded-full"></span>
      </span>
    </>
  )
}

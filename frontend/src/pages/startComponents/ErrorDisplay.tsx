interface ErrorDisplayProps {
  error: { title: string; message: string } | null
}

export default function ErrorDisplay({ error }: ErrorDisplayProps) {
  if (!error) return null
  return (
    <div className="p-2 sm:p-4 rounded-xl bg-destructive/10 border border-destructive/20 flex flex-col gap-0.5 sm:gap-1">
      <h4 className="font-semibold text-xs sm:text-sm text-destructive leading-tight">{error.title}</h4>
      <p className="text-[10px] sm:text-xs text-destructive/80 leading-tight">{error.message}</p>
    </div>
  )
}

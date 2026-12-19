export default function ColorGrid({
  strokeWidth = 3,
}: {
  strokeWidth?: number;
}) {
  return (
    <>
      <div
        className={`rotate-[10deg] bg-white absolute inset-0 [background:conic-gradient(#dc2626_0deg_90deg,#2461e5_90deg_180deg,#c48604_180deg_270deg,#16a34a_270deg_360deg)] w-[100%] aspect-[0.6] border-3 border-white top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[50%] shadow-lg`}
        style={{
          borderWidth: strokeWidth,
        }}
      />
    </>
  );
}

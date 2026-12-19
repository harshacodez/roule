interface PlusFourIconProps {
  colors?: [string, string, string, string]; // order: green, blue, red, yellow
}

export default function PlusFourIcon({
  colors = ["#3E9E32", "#3F4CFF", "#C11F1F", "#DED71F"], // default UNO colors
}: PlusFourIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="100%"
      height="100%"
      viewBox="0 0 512 660"
      preserveAspectRatio="xMidYMid meet"
      className="overflow-visible"
    >
      {/* Flat drop shadow */}
      <g transform="translate(12, 12)">
        <rect x="25.6" y="330" width={200} height={320} rx={25} fill="#000" />
        <rect x="128" y="165" width={200} height={320} rx={25} fill="#000" />
        <rect x="230.4" y="231" width={200} height={320} rx={25} fill="#000" />
        <rect x="332.8" y="66" width={200} height={320} rx={25} fill="#000" />
      </g>

      {/* Main drawing */}
      <g>
        {/* Card 1 (Green) */}
        <rect
          x="25.6"
          y="330"
          width={200}
          height={320}
          rx={25}
          fill={colors[0]}
          stroke="#000"
          strokeWidth="8"
        />
        {/* Card 2 (Blue) */}
        <rect
          x="128"
          y="165"
          width={200}
          height={320}
          rx={25}
          fill={colors[1]}
          stroke="#000"
          strokeWidth="8"
        />
        {/* Card 3 (Red) */}
        <rect
          x="230.4"
          y="231"
          width={200}
          height={320}
          rx={25}
          fill={colors[2]}
          stroke="#000"
          strokeWidth="8"
        />
        {/* Card 4 (Yellow) */}
        <rect
          x="332.8"
          y="66"
          width={200}
          height={320}
          rx={25}
          fill={colors[3]}
          stroke="#000"
          strokeWidth="8"
        />
      </g>
    </svg>
  );
}

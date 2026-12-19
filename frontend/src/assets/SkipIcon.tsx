import React from "react";

interface SkipIconProps {
  /** Primary color (default: UNO red #e30613) */
  color?: string;
  /** Optional className for external styling */
  className?: string;
}

export const SkipIcon: React.FC<SkipIconProps> = ({
  color = "#e30613",
  className,
}) => {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="xMidYMid meet"
      style={{ width: "100%", height: "100%" }}
    >
      {/* Flat drop shadow */}
      <g transform="translate(3, 3)">
        <circle
          cx="50"
          cy="50"
          r="35"
          fill="none"
          stroke="#000"
          strokeWidth="10"
        />
        <line
          x1="28"
          y1="72"
          x2="72"
          y2="28"
          stroke="#000"
          strokeWidth="8"
          strokeLinecap="round"
        />
      </g>

      {/* Main drawing */}
      <g>
        {/* Ring: black outline */}
        <circle
          cx="50"
          cy="50"
          r="35"
          fill="none"
          stroke="#000"
          strokeWidth="10"
        />
        {/* Ring: red color */}
        <circle
          cx="50"
          cy="50"
          r="35"
          fill="none"
          stroke={color}
          strokeWidth="8"
        />

        {/* Slash (colored, no outline) */}
        <line
          x1="28"
          y1="72"
          x2="72"
          y2="28"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
};

export default SkipIcon;

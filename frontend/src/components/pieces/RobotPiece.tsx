const LudoRobotToken = ({ color = "#E64C3C", size = 200 }) => {
  return (
    <div 
      className="relative flex flex-col items-center justify-end" 
      style={{ width: size, height: size * 1.2 }}
    >
      <style>
        {`
          @keyframes hover-robot { 
            0% { transform: translateY(0px); }
            100% { transform: translateY(-15px); }
          }
          @keyframes blink-eyes {
            0%, 92%, 100% { transform: scaleY(1); }
            96% { transform: scaleY(0.1); }
          }
          @keyframes bounce-arm-left {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(-8deg); }
          }
          @keyframes bounce-arm-right {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(8deg); }
          }
          
          .anim-hover { animation: hover-robot 1.2s ease-in-out infinite alternate; }
          .anim-eyes ellipse { transform-origin: center; animation: blink-eyes 3.5s infinite; }
          .anim-arm-left { transform-origin: right center; animation: bounce-arm-left 1.2s ease-in-out infinite alternate; }
          .anim-arm-right { transform-origin: left center; animation: bounce-arm-right 1.2s ease-in-out infinite alternate; }
        `}
      </style>

      {/* The Floating Robot */}
      <div className="anim-hover z-10 w-full">
        <svg 
          viewBox="0 0 600 800" 
          width="100%" 
          height="100%" 
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* LEFT ARM */}
          <g className="anim-arm-left">
            {/* Darker shade for base */}
            <path fill={color} style={{ filter: 'brightness(0.8)' }} d="M184 430.9c-44-18.9-84.8 18-94.2 44.1 -10.9-3.3-22.1-1.3-28.8 5.5 -1 1-1.8 2-2.6 3.2 -1.9 2.1-4.5 5.2-6.2 8.3 -5.8 10-2.3 23.1 7.7 32.4l3.8-3.7 5.7-7.1 -3.8 3.8c-6.8-6.4-10.6-14.6-10.5-22.3 -0.1 7.7 3.7 15.9 10.5 22.2l3.8-3.7c-4.8-5.1-6.7-11.7-4.8-17.3 5.6-3.5 13.8-3.4 21 0.8 8.7 5 13 14.3 10.5 21.7 -2.4 1.5-5.3 2.4-8.4 2.5l-5.7 7.1 0.1 6c8.5 0.8 16.5-1.6 21.7-6.8 1.2-1.2 6.3-7.3 7.2-8.8 0 0 0 0 0-0.1 0.6-0.8 1.1-1.5 1.6-2.4 5.5-9.5 2.6-22.1-6.4-31.2 13.2-12.9 33.1-25.2 48.8-9.1C156.5 477.4 189.1 433.1 184 430.9z"/>
            {/* Lighter shade for highlight */}
            <path fill={color} style={{ filter: 'brightness(0.95)' }} d="M106.3 485c-2.4-2.4-5.2-4.6-8.4-6.5 -2.6-1.5-5.3-2.7-8.1-3.5 -10.9-3.3-22.1-1.3-28.8 5.5 -1.2 1.2-2.3 2.6-3.2 4.1 -5.8 10-2.3 23.3 7.7 32.5l3.8-3.7c-4.8-5.1-6.7-11.7-4.8-17.3 0.3-0.8 0.6-1.6 1.1-2.4 4.1-7.1 14.2-9.2 23.3-5.1 0.8 0.3 1.5 0.7 2.3 1.2 1.9 1.1 3.6 2.4 5.1 3.9 5.9 5.9 7.9 14 4.3 20.2 -1.1 2-2.7 3.5-4.6 4.7 -2.4 1.5-5.3 2.4-8.4 2.5l0.1 6c9.4 0.9 18.2-2.1 23.3-8.7 0.6-0.8 1.1-1.5 1.6-2.4C118.1 506.6 115.2 494.1 106.3 485z"/>
          </g>

          {/* RIGHT ARM */}
          <g className="anim-arm-right">
            {/* Lighter shade */}
            <path fill={color} style={{ filter: 'brightness(0.95)' }} d="M547.7 492c-1.8-3-4.3-6.1-6.2-8.3 -0.8-1.2-1.6-2.2-2.6-3.2 -6.7-6.8-17.8-8.8-28.8-5.5 -9.3-26.1-50.2-63-94.1-44.1 -5.1 2.2 27.5 46.5 28.9 45 15.6-16.1 35.6-3.8 48.8 9.1 -8.9 9.1-11.9 21.6-6.4 31.2 0.5 0.8 1 1.6 1.6 2.4 0 0 0 0 0 0.1 0.9 1.6 6 7.6 7.2 8.8 5.2 5.3 13.2 7.7 21.7 6.8l0.1-6 -5.7-7.1c-3.1-0.1-6-1-8.4-2.5 -2.5-7.5 1.8-16.7 10.5-21.7 7.2-4.2 15.5-4.2 21-0.8 1.9 5.6-0.1 12.2-4.8 17.3l3.8 3.7c6.8-6.3 10.6-14.5 10.5-22.2 0.2 7.8-3.6 16-10.5 22.3l-3.8-3.7 5.7 7 3.8 3.8C550 515.1 553.5 502 547.7 492z"/>
            {/* Darker shade */}
            <path fill={color} style={{ filter: 'brightness(0.8)' }} d="M547.7 492c-3.1-5.4-8.8-11-8.8-11s0 0 0 0c1.2 1 2.3 2.4 3.2 3.9 5.8 10 2.3 23.1-7.7 32.4l-3.8-3.7 5.7 7 3.8 3.8C550 515.1 553.5 502 547.7 492z"/>
          </g>

          {/* MAIN BODY */}
          <g>
            {/* Base lower body */}
            <path fill={color} style={{ filter: 'brightness(0.8)' }} d="M137.4 525.6c0-47.9 60.7-219.3 162.6-219.3 101.9 0 162.6 171.9 162.6 219.3 0 47.5-137.9 56.4-162.6 56.4C275.3 582.1 137.4 573.5 137.4 525.6z"/>
            {/* Upper body collar */}
            <path fill={color} style={{ filter: 'brightness(0.95)' }} d="M438.8 437.2c-21.1 18.1-64.2 43.3-140.1 43.3 -67.7 0-86.4 14.8-96.7 39.2 -1.9 4.5-3.1 9.7-3.1 15.1 0 13.9 7.7 29.5 29.4 40.2 0 0 0 0 0 0 -0.3 0-0.5 0-0.8 0 0.3 0.1 0.5 0.3 0.8 0.4 31.4 5.2 61.4 6.7 71.7 6.7 24.7 0 162.6-8.9 162.6-56.4C462.6 508.1 454.3 473.7 438.8 437.2z"/>
            
            {/* ENERGY METER (Changed to White/Neutral to contrast with the colored body) */}
            <g>
              {/* Meter Track */}
              <path fill="rgba(0,0,0,0.2)" d="M370.5 535.3c-0.1 0-0.2 0-0.4 0.1 -18 2.8-41.2 5-70 5 -44.7 0-75.9-5.2-95.4-10.1l-5.8 3c20 5.4 53.1 11.5 101.2 11.5 87.8 0 125-20 125-20l-4.5-3C420.7 521.8 405.2 529.8 370.5 535.3z"/>
              {/* Meter Fill */}
              <path fill="#FFFFFF" opacity="0.9" d="M368.7 521.5l-0.4-4.2c-18.5 3.2-41.7 5.8-68.2 5.8 -39.1 0-71.1-5.6-91.6-10.4 -0.5 1.7-0.9 3.2-1.3 4.6 -1.3 5-1.9 8.6-2.6 13 19.5 4.9 50.7 10.1 95.4 10.1 28.8 0 52-2.1 70-5L368.7 521.5z"/>
              {/* Meter Shadow Accent */}
              <path fill="#000000" opacity="0.15" d="M418.5 513.6l-2.3-8.4c0 0-17.5 6.8-47.1 12 -0.2 0-0.5 0.1-0.7 0.1l0.4 4.2 1.4 13.9c0.1 0 0.2 0 0.4-0.1 34.7-5.5 50.2-13.5 50.2-13.5L418.5 513.6z"/>
            </g>
          </g>

          {/* HEAD */}
          <g>
            {/* Main Head Shell - Base Color */}
            <path fill={color} d="M460.3 268.3c-3-50.9-81.4-57.8-160.3-57.8 -78.8 0-156.6 6.9-160 57.4 -1.6 9.5-2.1 21.5-2.1 36.4 0 53.6 3.2 89.9 25.1 109.7 2 1.8 4.1 3.6 6.3 5.3 37.4 29.4 98.6 43.4 130.7 43.4 32.5 0 93.3-13.9 130.7-43.2 2.3-1.8 4.4-3.6 6.5-5.5 21.9-19.8 25.2-56.1 25.2-109.7C462.4 289.6 461.9 277.7 460.3 268.3z"/>
            
            {/* Glass Face Plate (Kept grey/blue so the eyes stand out) */}
            <path fill="#9BB2B0" d="M444.4 302.4c-0.1-16.4-0.8-35.6-5.7-44 -1.3-2.3-3.6-6.2-19.4-7 -9.8-0.5-20.2-1-30.7-1.4 -33.2-1.3-67.8-1.9-88.7-1.9 -20.9 0-55.4 0.7-88.7 1.9 -10.5 0.4-20.8 0.9-30.5 1.4 -15.8 0.8-17.9 4.5-19.3 7 -4.7 8.2-5.5 26.8-5.6 43 0.1 46.6 1.8 76.4 17.2 90.4 2.3 2.1 4.9 4.2 7.5 6.2 33.3 24.9 89.7 38.8 119.4 38.8 25.6 0 71.6-10.3 105.3-29 5.1-2.9 10-5.9 14.4-9.1 3-2.2 5.9-4.5 8.5-6.8 6.3-5.7 10.2-14.1 12.6-25.2 2.9-13.5 3.5-31.1 3.7-52.7 0-3.1 0-6.2 0-9.4C444.4 303.7 444.4 303 444.4 302.4z"/>
            
            {/* Blinking Eyes */}
            <g className="anim-eyes">
              <ellipse fill="#2C3332" cx="231" cy="316.7" rx="6.3" ry="17"/>
              <ellipse fill="#2C3332" cx="369" cy="316.7" rx="6.3" ry="17"/>
            </g>

            {/* Robot Hat Base */}
            <g>
              <path fill={color} style={{ filter: 'brightness(0.95)' }} d="M354.3 220.3c0-29.9-24.3-54.2-54.2-54.2 -29.9 0-54.2 24.3-54.2 54.2 0 4.7 24.3 4.7 54.2 4.7C330.1 225 354.3 225 354.3 220.3z"/>
              {/* Standard status lights to keep the robot theme */}
              <circle fill="#F0C419" cx="300.4" cy="207" r="8.1"/>
              <circle fill="#E64C3C" cx="324.7" cy="206" r="8.1" /> 
              <circle fill="#4EBA64" cx="275.3" cy="206" r="8.1"/>
            </g>
          </g>
        </svg>
      </div>
    </div>
  );
};

export default LudoRobotToken;
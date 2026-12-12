import React, { useId } from "react";
import "./CircularText.css";

const CircularText = ({
  text = "REACT APP RESUME PAGE\u00A0✦\u00A0DINH LUONG TA\u00A0✦\u00A0DLUONGTA TSCEND\u00A0✦\u00A0",
}) => {
  const radius = 180;
  const pathLength = 2 * Math.PI * radius;
  const gradientId = useId();
  const pathId = useId();

  return (
    <div className="circular-text-wrapper">
      <svg
        className="circular-text-svg"
        viewBox="0 0 400 400"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <path
            id={pathId}
            d="
              M 200 200 
              m -180 0
              a 180 180 0 1 1 360 0
              a 180 180 0 1 1 -360 0
            "
            fill="none"
          />
          <linearGradient
            id={gradientId}
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1="0"
            x2="400"
            y2="400"
          >
            <stop offset="0%" stopColor="#ff5a00" />
            <stop offset="50%" stopColor="#ff2e63" />
            <stop offset="100%" stopColor="#ff1493" />
          </linearGradient>
        </defs>

        <circle
          cx="200"
          cy="200"
          r="180"
          fill="transparent"
          stroke={`url(#${gradientId})`}
          strokeWidth="38"
        />

        <text
          className="circular-text"
          xmlSpace="preserve"
          dominantBaseline="middle"
        >
          <textPath
            href={`#${pathId}`}
            startOffset="0%"
            textLength={pathLength}
            lengthAdjust="spacing"
          >
            {text}
          </textPath>
        </text>
      </svg>
    </div>
  );
};

export default CircularText;
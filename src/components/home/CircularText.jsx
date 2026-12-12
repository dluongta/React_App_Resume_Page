
import React from "react";
import "./CircularText.css";

const CircularText = ({
  text = "REACT APP RESUME PAGE\u00A0✦\u00A0DINH LUONG TA\u00A0✦\u00A0DLUONGTA TSCEND\u00A0✦\u00A0",
}) => {
  const radius = 180;
  const pathLength = 2 * Math.PI * radius;

  return (
    <div className="circular-text-wrapper">
      <svg
        className="circular-text-svg"
        viewBox="0 0 400 400"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <path
            id="circularTextPath"
            d="
              M 200 200
              m -180 0
              a 180 180 0 1 1 360 0
              a 180 180 0 1 1 -360 0
            "
            fill="none"
          />

          <linearGradient
            id="circleGradient"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            <stop offset="0%" stopColor="#ff6a00" />
            <stop offset="35%" stopColor="#ff477e" />
            <stop offset="70%" stopColor="#c026d3" />
            <stop offset="100%" stopColor="#7138ff" />
          </linearGradient>
        </defs>

        <circle
          cx="200"
          cy="200"
          r="180"
          fill="none"
          stroke="url(#circleGradient)"
          strokeWidth="38"
        />

        <text
          className="circular-text"
          xmlSpace="preserve"
          dominantBaseline="middle"
        >
          <textPath
            href="#circularTextPath"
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

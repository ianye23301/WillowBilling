import React from 'react';

export const ChartSimpleGradient: React.FC = React.memo(() => (
  <>
    <linearGradient
      id="simpleGradient"
      x1="0"
      y1="0"
      x2="0"
      y2="1"
    >
      <stop
        offset="5%"
        stopColor="hsl(var(--primary))"
        stopOpacity={0.95}
      />
      <stop
        offset="95%"
        stopColor="hsl(var(--primary))"
        stopOpacity={0.6}
      />
    </linearGradient>
    <linearGradient
      id="patientPaidGradient"
      x1="0"
      y1="0"
      x2="0"
      y2="1"
    >
      <stop
        offset="5%"
        stopColor="hsl(var(--secondary))"
        stopOpacity={0.2}
      />
      <stop
        offset="95%"
        stopColor="hsl(var(--secondary))"
        stopOpacity={0.6}
      />
    </linearGradient>
  </>
));

ChartSimpleGradient.displayName = 'ChartSimpleGradient';

export const Chart3DGradient: React.FC = () => (
<defs>
  <linearGradient
    id="insurancePaidGradient"
    x1="100%"
    y1="0%"
    x2="0%"
    y2="100%"
  >
    <stop
      offset="0%"
      stopColor="hsl(var(--primary-light, 210 40% 98%))"
      stopOpacity={1}
    />
    <stop
      offset="20%"
      stopColor="hsl(var(--primary))"
      stopOpacity={0.9}
    />
    <stop
      offset="100%"
      stopColor="hsl(var(--primary-dark, 210 40% 80%))"
      stopOpacity={1}
    />
  </linearGradient>
  <linearGradient
    id="patientPaidGradient"
    x1="100%"
    y1="0%"
    x2="0%"
    y2="100%"
  >
    <stop
      offset="0%"
      stopColor="hsl(var(--secondary-light, 220 14% 96%))"
      stopOpacity={1}
    />
    <stop
      offset="20%"
      stopColor="hsl(var(--secondary))"
      stopOpacity={0.9}
    />
    <stop
      offset="100%"
      stopColor="hsl(var(--secondary-dark, 220 14% 78%))"
      stopOpacity={0.7}
    />
  </linearGradient>
</defs>
)

import chroma from "chroma-js"; // New import

const baseColor = '#8271EB'; // Original Purple
export const colorsArray = chroma.scale([
  chroma(baseColor).darken(2),
  chroma(baseColor).darken(1),
  baseColor,
  chroma(baseColor).brighten(1),
  chroma(baseColor).brighten(2)
])
.mode('lch')
.colors(10)
.concat([
  '#9932CC', // Dark Orchid
  '#BA55D3', // Medium Orchid
  '#DA70D6', // Orchid
  '#EE82EE', // Violet
  '#FF00FF', // Magenta
  '#DDA0DD', // Plum
  '#D8BFD8', // Thistle
  '#E6E6FA', // Lavender
  '#FF69B4', // Hot Pink
  '#FF1493'  // Deep Pink
]);
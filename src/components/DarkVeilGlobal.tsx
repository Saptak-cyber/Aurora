// import DarkVeil from './DarkVeil';

// <div style={{ width: '100%', height: '600px', position: 'relative' }}>
//   <DarkVeil />
// </div>

'use client';
import React, { memo } from 'react';
import DarkVeil from './DarkVeil';

type DarkVeilGlobalProps = {
  fullScreen?: boolean;               // render as fixed background behind all content
  height?: number | string;           // height when not fullScreen
  className?: string;
  style?: React.CSSProperties;
  zIndex?: number;                    // z-index when fullScreen
} & React.ComponentProps<typeof DarkVeil>;

const DarkVeilGlobal = memo(function DarkVeilGlobal({
  fullScreen = false,
  height = 600,
  className,
  style,
  zIndex = -1,
  ...rest
}: DarkVeilGlobalProps) {
  const { hueShift = 108, speed=1.4, ...restProps } = rest;

  const containerStyle: React.CSSProperties = fullScreen
    ? {
        position: 'fixed',
        inset: 0,
        zIndex,
        pointerEvents: 'none', // keep it behind; don't intercept UI events
        ...style,
      }
    : {
        position: 'relative',
        width: '100%',
        height: typeof height === 'number' ? `${height}px` : height,
        ...style,
      };

  return (
    <div aria-hidden className={className} style={containerStyle}>
      <DarkVeil hueShift={hueShift} speed={speed} {...restProps} />
    </div>
  );
});

export default DarkVeilGlobal;
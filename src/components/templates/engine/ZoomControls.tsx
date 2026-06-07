'use client';

import React from 'react';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';

const ZOOM_STEPS = [0.5, 0.6, 0.7, 0.75, 0.8, 0.9, 1.0, 1.1, 1.25];

interface ZoomControlsProps {
  zoom:      number;
  onChange:  (zoom: number) => void;
  className?: string;
}

export default function ZoomControls({ zoom, onChange, className = '' }: ZoomControlsProps) {
  const currentIndex = ZOOM_STEPS.indexOf(zoom);
  const canZoomIn    = currentIndex < ZOOM_STEPS.length - 1;
  const canZoomOut   = currentIndex > 0;

  const zoomIn  = () => canZoomIn  && onChange(ZOOM_STEPS[currentIndex + 1]);
  const zoomOut = () => canZoomOut && onChange(ZOOM_STEPS[currentIndex - 1]);
  const reset   = () => onChange(0.75);

  return (
    <div className={`flex items-center gap-1 ${className}`}>
      <button
        onClick={zoomOut}
        disabled={!canZoomOut}
        className="h-7 w-7 flex items-center justify-center rounded-md border border-border bg-secondary hover:bg-accent transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
        title="Zoom out"
      >
        <ZoomOut className="h-3.5 w-3.5 text-muted-foreground" />
      </button>

      <span className="min-w-[44px] text-center text-[12px] font-medium text-foreground tabular-nums">
        {Math.round(zoom * 100)}%
      </span>

      <button
        onClick={zoomIn}
        disabled={!canZoomIn}
        className="h-7 w-7 flex items-center justify-center rounded-md border border-border bg-secondary hover:bg-accent transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
        title="Zoom in"
      >
        <ZoomIn className="h-3.5 w-3.5 text-muted-foreground" />
      </button>

      <button
        onClick={reset}
        className="h-7 w-7 flex items-center justify-center rounded-md border border-border bg-secondary hover:bg-accent transition-colors"
        title="Reset zoom"
      >
        <RotateCcw className="h-3 w-3 text-muted-foreground" />
      </button>
    </div>
  );
}

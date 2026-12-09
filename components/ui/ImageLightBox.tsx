'use client';

import { RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';
import { useEffect, useId, useState, type MouseEvent, type WheelEvent } from 'react';

interface ImageLightBoxProps {
  src: string;
  alt: string;
  title?: string;
  onClose: () => void;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 4;
const ZOOM_STEP = 0.5;

/**
 * Full-screen image lightbox with zoom and pan controls for inspecting uploaded receipts.
 */
export function ImageLightBox({ src, alt, title, onClose }: ImageLightBoxProps) {
  const titleId = useId();
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === '+' || event.key === '=') setZoom((z) => Math.min(MAX_ZOOM, z + ZOOM_STEP));
      if (event.key === '-') {
        setZoom((z) => {
          const next = Math.max(MIN_ZOOM, z - ZOOM_STEP);
          if (next === 1) setPan({ x: 0, y: 0 });
          return next;
        });
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  function zoomIn() {
    setZoom((z) => Math.min(MAX_ZOOM, Number((z + ZOOM_STEP).toFixed(2))));
  }

  function zoomOut() {
    setZoom((z) => {
      const next = Math.max(MIN_ZOOM, Number((z - ZOOM_STEP).toFixed(2)));
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  }

  function resetZoom() {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }

  function handleWheel(event: WheelEvent<HTMLDivElement>) {
    event.preventDefault();
    if (event.deltaY < 0) {
      zoomIn();
    } else {
      zoomOut();
    }
  }

  function handleMouseDown(event: MouseEvent<HTMLDivElement>) {
    if (zoom <= 1) return;
    setDragging(true);
    setDragStart({ x: event.clientX - pan.x, y: event.clientY - pan.y });
  }

  function handleMouseMove(event: MouseEvent<HTMLDivElement>) {
    if (!dragging || zoom <= 1) return;
    setPan({ x: event.clientX - dragStart.x, y: event.clientY - dragStart.y });
  }

  function handleMouseUp() {
    setDragging(false);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? titleId : undefined}
      aria-label={title ? undefined : alt}
      className="fixed inset-0 z-[60] flex flex-col bg-slate-950/85 backdrop-blur-xs"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="flex items-center justify-between border-b border-white/10 bg-slate-950/70 px-4 py-3 text-white">
        <div className="min-w-0">
          {title && (
            <h3 id={titleId} className="truncate text-sm font-medium">
              {title}
            </h3>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={zoomOut}
            disabled={zoom <= MIN_ZOOM}
            aria-label="Zoom out"
            className="rounded-md p-1.5 text-white/85 transition-colors hover:bg-white/10 disabled:opacity-40"
          >
            <ZoomOut className="size-4" aria-hidden />
          </button>
          <span className="min-w-12 text-center font-mono text-xs">{Math.round(zoom * 100)}%</span>
          <button
            type="button"
            onClick={zoomIn}
            disabled={zoom >= MAX_ZOOM}
            aria-label="Zoom in"
            className="rounded-md p-1.5 text-white/85 transition-colors hover:bg-white/10 disabled:opacity-40"
          >
            <ZoomIn className="size-4" aria-hidden />
          </button>
          <button
            type="button"
            onClick={resetZoom}
            aria-label="Reset zoom"
            className="rounded-md p-1.5 text-white/85 transition-colors hover:bg-white/10"
          >
            <RotateCcw className="size-4" aria-hidden />
          </button>
          <span className="mx-1 h-4 w-px bg-white/20" aria-hidden />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close lightbox"
            className="rounded-md p-1.5 text-white/85 transition-colors hover:bg-white/10"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
      </div>

      <div
        className="flex flex-1 items-center justify-center overflow-hidden p-4 select-none"
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          draggable={false}
          onDoubleClick={() => (zoom > 1 ? resetZoom() : zoomIn())}
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            cursor: zoom > 1 ? (dragging ? 'grabbing' : 'grab') : 'zoom-in',
          }}
          className="max-h-[85vh] max-w-[92vw] rounded object-contain transition-transform duration-150 ease-out"
        />
      </div>
    </div>
  );
}

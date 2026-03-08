'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { ZoomIn, ZoomOut, Check, X } from 'lucide-react';

interface AvatarCropperProps {
  imageSrc: string;
  onSave: (croppedDataUrl: string) => void;
  onCancel: () => void;
}

export default function AvatarCropper({ imageSrc, onSave, onCancel }: AvatarCropperProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [image, setImage] = useState<HTMLImageElement | null>(null);

  const CANVAS_SIZE = 280;

  // Load image
  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      setImage(img);
      // Fit image to canvas initially
      const fitScale = CANVAS_SIZE / Math.min(img.width, img.height);
      setScale(fitScale);
      setOffset({
        x: (CANVAS_SIZE - img.width * fitScale) / 2,
        y: (CANVAS_SIZE - img.height * fitScale) / 2,
      });
    };
    img.src = imageSrc;
  }, [imageSrc]);

  // Draw image on canvas
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !image) return;

    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // Draw image with current transform
    ctx.drawImage(
      image,
      offset.x,
      offset.y,
      image.width * scale,
      image.height * scale
    );

    // Draw circular mask overlay
    ctx.globalCompositeOperation = 'destination-in';
    ctx.beginPath();
    ctx.arc(CANVAS_SIZE / 2, CANVAS_SIZE / 2, CANVAS_SIZE / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  }, [image, scale, offset]);

  useEffect(() => {
    draw();
  }, [draw]);

  // Pointer events for dragging
  const handlePointerDown = (e: React.PointerEvent) => {
    setDragging(true);
    setDragStart({ x: e.clientX - offset.x, y: e.clientY - offset.y });
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragging) return;
    setOffset({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  // Zoom
  const zoom = (direction: 'in' | 'out') => {
    setScale((prev) => {
      const newScale = direction === 'in' ? prev * 1.2 : prev / 1.2;
      const minScale = CANVAS_SIZE / Math.max(image?.width || 1, image?.height || 1) * 0.5;
      return Math.max(minScale, Math.min(newScale, 5));
    });
  };

  // Pinch zoom
  const lastTouchDist = useRef<number | null>(null);
  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (e.touches.length === 2) {
      e.preventDefault();
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      if (lastTouchDist.current !== null) {
        const delta = dist / lastTouchDist.current;
        setScale((prev) => {
          const minScale = CANVAS_SIZE / Math.max(image?.width || 1, image?.height || 1) * 0.5;
          return Math.max(minScale, Math.min(prev * delta, 5));
        });
      }
      lastTouchDist.current = dist;
    }
  }, [image]);

  const handleTouchEnd = useCallback(() => {
    lastTouchDist.current = null;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.addEventListener('touchmove', handleTouchMove, { passive: false });
    canvas.addEventListener('touchend', handleTouchEnd);
    return () => {
      canvas.removeEventListener('touchmove', handleTouchMove);
      canvas.removeEventListener('touchend', handleTouchEnd);
    };
  }, [handleTouchMove, handleTouchEnd]);

  // Save cropped result
  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Re-draw at higher resolution for quality
    const outputCanvas = document.createElement('canvas');
    outputCanvas.width = 400;
    outputCanvas.height = 400;
    const ctx = outputCanvas.getContext('2d');
    if (!ctx || !image) return;

    const ratio = 400 / CANVAS_SIZE;
    ctx.drawImage(
      image,
      offset.x * ratio,
      offset.y * ratio,
      image.width * scale * ratio,
      image.height * scale * ratio
    );
    ctx.globalCompositeOperation = 'destination-in';
    ctx.beginPath();
    ctx.arc(200, 200, 200, 0, Math.PI * 2);
    ctx.fill();

    onSave(outputCanvas.toDataURL('image/jpeg', 0.9));
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-[100] flex flex-col items-center justify-center px-4">
      <p className="text-white text-[length:var(--text-body)] font-medium mb-4">
        Drag to reposition, pinch or use buttons to zoom
      </p>

      <div className="relative mb-4">
        {/* Guide circle */}
        <div
          className="absolute inset-0 rounded-full border-2 border-white/40 pointer-events-none z-10"
          style={{ width: CANVAS_SIZE, height: CANVAS_SIZE }}
        />
        <canvas
          ref={canvasRef}
          width={CANVAS_SIZE}
          height={CANVAS_SIZE}
          className="rounded-full cursor-grab active:cursor-grabbing touch-none"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
        />
      </div>

      {/* Zoom controls */}
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => zoom('out')}
          className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white hover:bg-white/30"
        >
          <ZoomOut className="w-5 h-5" />
        </button>
        <div className="w-32 h-1 bg-white/20 rounded-full relative">
          <div
            className="h-full bg-white rounded-full"
            style={{ width: `${Math.min(((scale - 0.2) / 4.8) * 100, 100)}%` }}
          />
        </div>
        <button
          onClick={() => zoom('in')}
          className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white hover:bg-white/30"
        >
          <ZoomIn className="w-5 h-5" />
        </button>
      </div>

      {/* Action buttons */}
      <div className="flex gap-4">
        <button
          onClick={onCancel}
          className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center text-white hover:bg-white/30"
        >
          <X className="w-6 h-6" />
        </button>
        <button
          onClick={handleSave}
          className="w-14 h-14 rounded-full bg-brand-forest flex items-center justify-center text-white hover:bg-brand-moss"
        >
          <Check className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}

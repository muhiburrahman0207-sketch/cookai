'use client';

import { useRef, useState } from 'react';
import { Camera, Upload, RotateCcw, Minus, Plus } from 'lucide-react';
import Button from '@/components/shared/Button';

interface CameraUploadProps {
  onImageSelected: (file: File, mealCount: number) => void;
  loading?: boolean;
}

export default function CameraUpload({
  onImageSelected,
  loading,
}: CameraUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [mealCount, setMealCount] = useState(3);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      alert('Image is too large. Please use an image under 10MB.');
      return;
    }

    // Convert HEIC to JPEG before preview so the browser can display it
    let previewFile = file;
    const isHeic =
      file.type === 'image/heic' ||
      file.type === 'image/heif' ||
      file.name.toLowerCase().endsWith('.heic') ||
      file.name.toLowerCase().endsWith('.heif');

    if (isHeic) {
      try {
        const heic2any = (await import('heic2any')).default;
        const blob = await heic2any({ blob: file, toType: 'image/jpeg', quality: 0.95 });
        const converted = Array.isArray(blob) ? blob[0] : blob;
        previewFile = new File([converted], file.name.replace(/\.heic$/i, '.jpg'), {
          type: 'image/jpeg',
        });
      } catch {
        // Fall back to original file if conversion fails
      }
    }

    setSelectedFile(previewFile);
    const url = URL.createObjectURL(previewFile);
    setPreview(url);
  };

  const handleRetake = () => {
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="flex flex-col items-center gap-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,image/heic,image/heif,.heic,.heif"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />

      {preview ? (
        <div className="w-full">
          <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-gray-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preview}
              alt="Fridge photo preview"
              className="absolute inset-0 w-full h-full object-cover"
            />
          </div>
          <div className="mt-4">
            <p className="text-[length:var(--text-body)] font-medium text-brand-forest mb-2">
              How many meal ideas?
            </p>
            <div className="flex items-center justify-center gap-4">
              <button
                onClick={() => setMealCount((c) => Math.max(1, c - 1))}
                disabled={mealCount <= 1}
                className="w-10 h-10 rounded-full bg-brand-mint flex items-center justify-center text-brand-forest disabled:opacity-30 transition-opacity"
              >
                <Minus className="w-5 h-5" />
              </button>
              <div className="flex flex-col items-center min-w-[80px]">
                <span className="text-3xl font-bold text-brand-forest">{mealCount}</span>
                <span className="text-[length:var(--text-caption)] text-brand-moss">
                  {mealCount === 1 ? 'meal' : 'meals'}
                </span>
              </div>
              <button
                onClick={() => setMealCount((c) => Math.min(4, c + 1))}
                disabled={mealCount >= 4}
                className="w-10 h-10 rounded-full bg-brand-mint flex items-center justify-center text-brand-forest disabled:opacity-30 transition-opacity"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <Button
              variant="secondary"
              onClick={handleRetake}
              className="flex-1"
              disabled={loading}
            >
              <RotateCcw className="w-4 h-4" />
              Retake
            </Button>
            <Button
              variant="primary"
              onClick={() => selectedFile && onImageSelected(selectedFile, mealCount)}
              className="flex-1"
              loading={loading}
            >
              Use this photo
            </Button>
          </div>
        </div>
      ) : (
        <div className="w-full">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full aspect-[4/3] rounded-2xl border-2 border-dashed border-brand-sage/50 bg-brand-mint/50 flex flex-col items-center justify-center gap-3 hover:border-brand-forest transition-colors"
          >
            <div className="w-16 h-16 rounded-full bg-brand-forest flex items-center justify-center">
              <Camera className="w-8 h-8 text-white" />
            </div>
            <span className="text-brand-forest font-semibold">
              Take a photo of your fridge
            </span>
            <span className="text-brand-moss text-[length:var(--text-caption)]">
              or tap to upload from gallery
            </span>
          </button>
          <button
            onClick={() => {
              if (fileInputRef.current) {
                fileInputRef.current.removeAttribute('capture');
                fileInputRef.current.click();
                fileInputRef.current.setAttribute('capture', 'environment');
              }
            }}
            className="w-full mt-3 flex items-center justify-center gap-2 text-brand-moss py-3 hover:underline"
          >
            <Upload className="w-4 h-4" />
            Upload from gallery
          </button>
        </div>
      )}
    </div>
  );
}

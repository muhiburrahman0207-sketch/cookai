'use client';

import { useState } from 'react';
import { compressImage } from '@/lib/image/compress';
import type { DetectedIngredient, ScanResult } from '@/types/recipe';

type ScanState = 'idle' | 'compressing' | 'uploading' | 'done' | 'error';

export function useScan() {
  const [state, setState] = useState<ScanState>('idle');
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const startScan = async (file: File) => {
    setState('compressing');
    setError(null);

    try {
      const base64 = await compressImage(file);
      setState('uploading');

      const formData = new FormData();
      // Convert base64 back to blob for upload
      const byteString = atob(base64);
      const ab = new ArrayBuffer(byteString.length);
      const ia = new Uint8Array(ab);
      for (let i = 0; i < byteString.length; i++) {
        ia[i] = byteString.charCodeAt(i);
      }
      const blob = new Blob([ab], { type: 'image/jpeg' });
      formData.append('image', blob, 'fridge.jpg');

      const res = await fetch('/api/scan', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Scan failed');
      }

      const data: ScanResult = await res.json();
      setScanResult(data);
      setState('done');
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setState('error');
      return null;
    }
  };

  const reset = () => {
    setState('idle');
    setScanResult(null);
    setError(null);
  };

  return { state, scanResult, error, startScan, reset };
}

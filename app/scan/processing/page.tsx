'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import LoadingScreen from '@/components/scan/LoadingScreen';

export default function ProcessingPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const startTime = Date.now();

    async function runScan() {
      const base64 = sessionStorage.getItem('pendingImage');
      if (!base64) {
        router.replace('/scan');
        return;
      }

      try {
        // Convert base64 to blob
        const byteString = atob(base64);
        const ab = new ArrayBuffer(byteString.length);
        const ia = new Uint8Array(ab);
        for (let i = 0; i < byteString.length; i++) {
          ia[i] = byteString.charCodeAt(i);
        }
        const blob = new Blob([ab], { type: 'image/jpeg' });
        const formData = new FormData();
        formData.append('image', blob, 'fridge.jpg');

        const res = await fetch('/api/scan', {
          method: 'POST',
          body: formData,
        });

        // Ensure minimum 1.5s display
        const elapsed = Date.now() - startTime;
        if (elapsed < 1500) {
          await new Promise((r) => setTimeout(r, 1500 - elapsed));
        }

        if (!res.ok) {
          throw new Error('Scan failed');
        }

        const data = await res.json();
        sessionStorage.removeItem('pendingImage');
        sessionStorage.setItem('scanResult', JSON.stringify(data));

        const highConfidence = data.ingredients.filter(
          (i: { confidence: number }) => i.confidence >= 0.6
        );

        if (highConfidence.length < 3) {
          router.replace('/scan/empty');
        } else {
          router.replace('/scan/ingredients');
        }
      } catch {
        setError('Something went wrong. Try again?');
      }
    }

    runScan();
  }, [router]);

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-5 gap-4">
        <p className="text-brand-forest text-[length:var(--text-h2)] font-semibold text-center">
          {error}
        </p>
        <button
          onClick={() => {
            setError(null);
            window.location.reload();
          }}
          className="bg-brand-forest text-white font-bold px-6 py-3 rounded-xl"
        >
          Try again
        </button>
        <button
          onClick={() => router.replace('/scan')}
          className="text-brand-moss hover:underline"
        >
          Re-scan a different photo
        </button>
      </div>
    );
  }

  return <LoadingScreen />;
}

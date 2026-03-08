'use client';

import { useRouter } from 'next/navigation';
import AppShell from '@/components/layout/AppShell';
import PageTitle from '@/components/shared/PageTitle';
import CameraUpload from '@/components/scan/CameraUpload';
import { compressImage } from '@/lib/image/compress';
import { useState } from 'react';

export default function ScanPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleImageSelected = async (file: File, mealCount: number) => {
    setLoading(true);
    try {
      const base64 = await compressImage(file);

      // Store image and meal count for processing page
      sessionStorage.setItem('pendingImage', base64);
      sessionStorage.setItem('mealCount', String(mealCount));
      router.push('/scan/processing');
    } catch {
      setLoading(false);
    }
  };

  return (
    <AppShell>
      <PageTitle
        title="Scan your fridge"
        subtitle="Take a photo and we'll find what's inside"
      />
      <CameraUpload onImageSelected={handleImageSelected} loading={loading} />
    </AppShell>
  );
}

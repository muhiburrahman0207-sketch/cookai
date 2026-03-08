async function convertHeicToJpeg(file: File): Promise<File> {
  const isHeic =
    file.type === 'image/heic' ||
    file.type === 'image/heif' ||
    file.name.toLowerCase().endsWith('.heic') ||
    file.name.toLowerCase().endsWith('.heif');

  if (!isHeic) return file;

  // Dynamic import to avoid SSR issues (heic2any uses window)
  const heic2any = (await import('heic2any')).default;
  const blob = await heic2any({ blob: file, toType: 'image/jpeg', quality: 0.95 });
  const converted = Array.isArray(blob) ? blob[0] : blob;
  return new File([converted], file.name.replace(/\.heic$/i, '.jpg'), {
    type: 'image/jpeg',
  });
}

export async function compressImage(file: File): Promise<string> {
  const jpegFile = await convertHeicToJpeg(file);

  // Send full resolution — no compression, no resizing
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      const base64 = dataUrl.split(',')[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(jpegFile);
  });
}

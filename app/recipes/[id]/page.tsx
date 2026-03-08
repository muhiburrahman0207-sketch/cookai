'use client';

import { useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';

export default function RecipeDetailPage() {
  const router = useRouter();
  const params = useParams();

  useEffect(() => {
    // Redirect to cook mode
    router.replace(`/recipes/${params.id}/cook`);
  }, [router, params.id]);

  return null;
}

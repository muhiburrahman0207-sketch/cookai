'use client';

import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';

const loadingCopy = {
  teen: ['Spotting the spinach...', 'On the case...', 'Almost ready!'],
  adult: [
    'Scanning ingredients...',
    'Analysing your fridge...',
    'Nearly there...',
  ],
  senior: [
    'Looking at your fridge...',
    'Finding recipes for you...',
    'Just a moment...',
  ],
};

interface LoadingScreenProps {
  audience?: 'teen' | 'adult' | 'senior';
}

export default function LoadingScreen({
  audience = 'adult',
}: LoadingScreenProps) {
  const [copyIndex, setCopyIndex] = useState(0);
  const messages = loadingCopy[audience];

  useEffect(() => {
    const interval = setInterval(() => {
      setCopyIndex((i) => (i + 1) % messages.length);
    }, 2000);
    return () => clearInterval(interval);
  }, [messages.length]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-5">
      <Loader2 className="w-12 h-12 text-brand-forest animate-spin mb-6" />
      <p className="text-[length:var(--text-h2)] font-semibold text-brand-forest text-center transition-opacity duration-300">
        {messages[copyIndex]}
      </p>
    </div>
  );
}

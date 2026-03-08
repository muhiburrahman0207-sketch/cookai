import { cn } from '@/lib/utils';

interface ProgressDotsProps {
  total: number;
  current: number;
}

export default function ProgressDots({ total, current }: ProgressDotsProps) {
  return (
    <div className="flex gap-2 justify-center mb-8">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={cn(
            'w-2 h-2 rounded-full transition-all duration-300',
            i <= current ? 'bg-brand-forest w-6' : 'bg-brand-sage/30'
          )}
        />
      ))}
    </div>
  );
}

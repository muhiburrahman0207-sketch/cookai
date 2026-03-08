'use client';

import { useEffect, useState } from 'react';
import { Plus, X, Package } from 'lucide-react';
import AppShell from '@/components/layout/AppShell';
import PageTitle from '@/components/shared/PageTitle';
import Button from '@/components/shared/Button';
import { useRouter } from 'next/navigation';

interface PantryItem {
  name: string;
  addedAt: string;
}

export default function PantryPage() {
  const router = useRouter();
  const [items, setItems] = useState<PantryItem[]>([]);
  const [newItem, setNewItem] = useState('');

  useEffect(() => {
    const stored = localStorage.getItem('pantry');
    if (stored) setItems(JSON.parse(stored));
  }, []);

  const save = (updated: PantryItem[]) => {
    setItems(updated);
    localStorage.setItem('pantry', JSON.stringify(updated));
  };

  const addItem = () => {
    const trimmed = newItem.trim();
    if (!trimmed) return;
    if (items.some((i) => i.name.toLowerCase() === trimmed.toLowerCase())) return;
    save([...items, { name: trimmed, addedAt: new Date().toISOString() }]);
    setNewItem('');
  };

  const removeItem = (name: string) => {
    save(items.filter((i) => i.name !== name));
  };

  const cookWithPantry = () => {
    const ingredients = items.map((i) => i.name);
    sessionStorage.setItem('confirmedIngredients', JSON.stringify(ingredients));
    sessionStorage.setItem('scanId', 'pantry');
    sessionStorage.setItem('mealCount', '3');
    router.push('/recipes');
  };

  return (
    <AppShell>
      <PageTitle
        title="My Pantry"
        subtitle="Track what's in your kitchen"
      />

      <div className="flex gap-2 mb-4">
        <input
          type="text"
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addItem()}
          placeholder="Add an ingredient..."
          className="flex-1 px-4 py-3 rounded-xl border border-brand-sage/30 bg-white text-brand-forest text-[length:var(--text-body)] placeholder:text-brand-sage focus:outline-none focus:border-brand-forest"
        />
        <button
          onClick={addItem}
          disabled={!newItem.trim()}
          className="w-12 h-12 rounded-xl bg-brand-forest text-white flex items-center justify-center disabled:opacity-30"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-12">
          <Package className="w-12 h-12 text-brand-sage mx-auto mb-3" />
          <p className="text-brand-moss mb-1">Your pantry is empty</p>
          <p className="text-[length:var(--text-caption)] text-brand-sage">
            Add items you always have at home
          </p>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-2 mb-6">
            {items.map((item) => (
              <div
                key={item.name}
                className="flex items-center gap-1.5 bg-white border border-brand-sage/20 rounded-full pl-4 pr-2 py-2"
              >
                <span className="text-[length:var(--text-body)] text-brand-forest">
                  {item.name}
                </span>
                <button
                  onClick={() => removeItem(item.name)}
                  className="w-6 h-6 rounded-full hover:bg-semantic-red-bg flex items-center justify-center"
                >
                  <X className="w-3.5 h-3.5 text-brand-sage hover:text-semantic-red" />
                </button>
              </div>
            ))}
          </div>

          <Button fullWidth onClick={cookWithPantry}>
            Cook with {items.length} ingredient{items.length !== 1 ? 's' : ''}
          </Button>
        </>
      )}
    </AppShell>
  );
}

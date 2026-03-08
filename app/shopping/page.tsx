'use client';

import { useEffect, useState } from 'react';
import { Plus, X, MapPin, ShoppingCart, Check, Store, ChevronDown, Sparkles, Navigation } from 'lucide-react';
import AppShell from '@/components/layout/AppShell';
import PageTitle from '@/components/shared/PageTitle';
import Button from '@/components/shared/Button';
import { cn } from '@/lib/utils';
import type { Recipe } from '@/types/recipe';

interface ShoppingItem {
  name: string;
  checked: boolean;
  category: string;
}

const SUPERMARKETS = [
  { id: 'tesco', name: 'Tesco', query: 'Tesco', color: 'bg-blue-500' },
  { id: 'sainsburys', name: "Sainsbury's", query: 'Sainsburys', color: 'bg-orange-500' },
  { id: 'aldi', name: 'Aldi', query: 'Aldi', color: 'bg-sky-500' },
  { id: 'lidl', name: 'Lidl', query: 'Lidl', color: 'bg-yellow-500' },
  { id: 'asda', name: 'Asda', query: 'Asda', color: 'bg-green-500' },
  { id: 'ms', name: 'M&S Food', query: 'M%26S+Food', color: 'bg-emerald-700' },
  { id: 'waitrose', name: 'Waitrose', query: 'Waitrose', color: 'bg-green-700' },
  { id: 'morrisons', name: 'Morrisons', query: 'Morrisons', color: 'bg-yellow-600' },
  { id: 'coop', name: 'Co-op', query: 'Co-op+food', color: 'bg-blue-700' },
  { id: 'iceland', name: 'Iceland', query: 'Iceland+food', color: 'bg-red-600' },
];

const CATEGORIES: Record<string, string[]> = {
  'Meat & Fish': ['chicken', 'beef', 'pork', 'lamb', 'salmon', 'tuna', 'fish', 'turkey', 'mince', 'steak', 'bacon', 'sausage', 'prawns', 'shrimp'],
  'Dairy & Eggs': ['milk', 'cheese', 'butter', 'yogurt', 'cream', 'egg', 'eggs'],
  'Fruit & Veg': ['apple', 'banana', 'tomato', 'onion', 'garlic', 'pepper', 'carrot', 'potato', 'lettuce', 'spinach', 'broccoli', 'mushroom', 'lemon', 'lime', 'avocado', 'cucumber', 'ginger', 'chilli', 'corn', 'peas', 'beans', 'celery', 'courgette', 'aubergine', 'cabbage', 'kale'],
  'Bakery': ['bread', 'tortilla', 'wrap', 'naan', 'pitta', 'roll', 'bun', 'bagel', 'croissant'],
  'Pantry': ['rice', 'pasta', 'flour', 'sugar', 'oil', 'vinegar', 'soy sauce', 'salt', 'pepper', 'spice', 'cumin', 'paprika', 'oregano', 'basil', 'stock', 'broth', 'coconut milk', 'tomato paste', 'canned', 'lentils', 'chickpeas', 'oats', 'honey', 'maple syrup', 'mustard', 'ketchup', 'mayo'],
};

function categorize(itemName: string): string {
  const lower = itemName.toLowerCase();
  for (const [category, keywords] of Object.entries(CATEGORIES)) {
    if (keywords.some((kw) => lower.includes(kw))) return category;
  }
  return 'Other';
}

// Build suggestions from past recipes and scans
function getSuggestions(currentItems: ShoppingItem[]): string[] {
  const currentNames = new Set(currentItems.map((i) => i.name.toLowerCase()));
  const pantryRaw = localStorage.getItem('pantry');
  const pantryItems = pantryRaw
    ? (JSON.parse(pantryRaw) as { name: string }[]).map((p) => p.name.toLowerCase())
    : [];

  const frequency = new Map<string, number>();

  // From past recipes in session
  const recipesRaw = sessionStorage.getItem('recipes');
  if (recipesRaw) {
    const recipes: Recipe[] = JSON.parse(recipesRaw);
    recipes.forEach((r) => {
      r.ingredients_used.forEach((ing) => {
        const lower = ing.toLowerCase();
        if (!currentNames.has(lower) && !pantryItems.includes(lower)) {
          frequency.set(lower, (frequency.get(lower) || 0) + 1);
        }
      });
    });
  }

  // From meal plan
  const planRaw = localStorage.getItem('mealPlan');
  if (planRaw) {
    const plan = JSON.parse(planRaw) as Record<string, Recipe | null>;
    Object.values(plan).forEach((recipe) => {
      if (!recipe) return;
      recipe.ingredients_used.forEach((ing) => {
        const lower = ing.toLowerCase();
        if (!currentNames.has(lower) && !pantryItems.includes(lower)) {
          frequency.set(lower, (frequency.get(lower) || 0) + 2);
        }
      });
    });
  }

  // From scan history
  const scanRaw = sessionStorage.getItem('scanResult');
  if (scanRaw) {
    const scan = JSON.parse(scanRaw);
    if (scan.ingredients) {
      scan.ingredients.forEach((ing: { name: string }) => {
        const lower = ing.name.toLowerCase();
        if (!currentNames.has(lower) && !pantryItems.includes(lower)) {
          frequency.set(lower, (frequency.get(lower) || 0) + 1);
        }
      });
    }
  }

  return Array.from(frequency.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name]) => name.charAt(0).toUpperCase() + name.slice(1));
}

export default function ShoppingPage() {
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [newItem, setNewItem] = useState('');
  const [preferredStore, setPreferredStore] = useState<string>('tesco');
  const [showStorePicker, setShowStorePicker] = useState(false);
  const [postcode, setPostcode] = useState('');
  const [editingPostcode, setEditingPostcode] = useState(false);
  const [postcodeInput, setPostcodeInput] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);

  // Load from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('shoppingList');
    if (stored) setItems(JSON.parse(stored));
    const store = localStorage.getItem('preferredStore');
    if (store) setPreferredStore(store);
    const pc = localStorage.getItem('postcode');
    if (pc) setPostcode(pc);
  }, []);

  // Recalculate suggestions when items change
  useEffect(() => {
    setSuggestions(getSuggestions(items));
  }, [items]);

  const save = (updated: ShoppingItem[]) => {
    setItems(updated);
    localStorage.setItem('shoppingList', JSON.stringify(updated));
  };

  const addItem = () => {
    const trimmed = newItem.trim();
    if (!trimmed) return;
    if (items.some((i) => i.name.toLowerCase() === trimmed.toLowerCase())) return;
    save([...items, { name: trimmed, checked: false, category: categorize(trimmed) }]);
    setNewItem('');
  };

  const addSuggestion = (name: string) => {
    if (items.some((i) => i.name.toLowerCase() === name.toLowerCase())) return;
    save([...items, { name, checked: false, category: categorize(name) }]);
  };

  const removeItem = (name: string) => {
    save(items.filter((i) => i.name !== name));
  };

  const toggleItem = (name: string) => {
    save(items.map((i) => (i.name === name ? { ...i, checked: !i.checked } : i)));
  };

  const clearChecked = () => {
    save(items.filter((i) => !i.checked));
  };

  const importFromMealPlan = () => {
    const planRaw = localStorage.getItem('mealPlan');
    if (!planRaw) return;
    const plan = JSON.parse(planRaw) as Record<string, Recipe | null>;
    const pantryRaw = localStorage.getItem('pantry');
    const pantryItems = pantryRaw
      ? (JSON.parse(pantryRaw) as { name: string }[]).map((p) => p.name.toLowerCase())
      : [];
    const existing = new Set(items.map((i) => i.name.toLowerCase()));
    const newItems: ShoppingItem[] = [];
    Object.values(plan).forEach((recipe) => {
      if (!recipe) return;
      recipe.ingredients_used.forEach((ing) => {
        const lower = ing.toLowerCase();
        if (!existing.has(lower) && !pantryItems.includes(lower)) {
          existing.add(lower);
          newItems.push({ name: ing.charAt(0).toUpperCase() + ing.slice(1), checked: false, category: categorize(ing) });
        }
      });
    });
    if (newItems.length > 0) save([...items, ...newItems]);
  };

  const importFromRecipes = () => {
    const recipesRaw = sessionStorage.getItem('recipes');
    if (!recipesRaw) return;
    const recipes: Recipe[] = JSON.parse(recipesRaw);
    const pantryRaw = localStorage.getItem('pantry');
    const pantryItems = pantryRaw
      ? (JSON.parse(pantryRaw) as { name: string }[]).map((p) => p.name.toLowerCase())
      : [];
    const existing = new Set(items.map((i) => i.name.toLowerCase()));
    const newItems: ShoppingItem[] = [];
    recipes.forEach((recipe) => {
      recipe.ingredients_used.forEach((ing) => {
        const lower = ing.toLowerCase();
        if (!existing.has(lower) && !pantryItems.includes(lower)) {
          existing.add(lower);
          newItems.push({ name: ing.charAt(0).toUpperCase() + ing.slice(1), checked: false, category: categorize(ing) });
        }
      });
    });
    if (newItems.length > 0) save([...items, ...newItems]);
  };

  const setStore = (storeId: string) => {
    setPreferredStore(storeId);
    localStorage.setItem('preferredStore', storeId);
    setShowStorePicker(false);
  };

  const savePostcode = () => {
    const trimmed = postcodeInput.trim().toUpperCase();
    setPostcode(trimmed);
    localStorage.setItem('postcode', trimmed);
    setEditingPostcode(false);
  };

  const store = SUPERMARKETS.find((s) => s.id === preferredStore) || SUPERMARKETS[0];
  const unchecked = items.filter((i) => !i.checked);
  const checked = items.filter((i) => i.checked);

  const grouped = unchecked.reduce<Record<string, ShoppingItem[]>>((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {});

  const categoryOrder = ['Fruit & Veg', 'Meat & Fish', 'Dairy & Eggs', 'Bakery', 'Pantry', 'Other'];

  // Build maps URL with postcode
  const locationQuery = postcode ? postcode.replace(/\s+/g, '+') : 'me';
  const storeMapUrl = `https://www.google.com/maps/search/${store.query}+near+${locationQuery}`;
  const allStoresMapUrl = `https://www.google.com/maps/search/supermarket+near+${locationQuery}`;

  return (
    <AppShell>
      <PageTitle title="Shopping List" />

      {/* Postcode */}
      <div className="mb-4">
        {editingPostcode ? (
          <div className="flex gap-2">
            <input
              type="text"
              value={postcodeInput}
              onChange={(e) => setPostcodeInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && savePostcode()}
              placeholder="Enter your postcode..."
              autoFocus
              className="flex-1 px-4 py-3 rounded-xl border border-brand-sage/30 bg-white text-brand-forest text-[length:var(--text-body)] placeholder:text-brand-sage focus:outline-none focus:border-brand-forest uppercase"
            />
            <button
              onClick={savePostcode}
              disabled={!postcodeInput.trim()}
              className="px-4 py-3 rounded-xl bg-brand-forest text-white font-semibold disabled:opacity-30"
            >
              Save
            </button>
          </div>
        ) : (
          <button
            onClick={() => {
              setPostcodeInput(postcode);
              setEditingPostcode(true);
            }}
            className="w-full flex items-center gap-3 p-3 rounded-xl bg-brand-pale hover:bg-brand-mint transition-colors"
          >
            <Navigation className="w-4 h-4 text-brand-forest" />
            <span className="text-[length:var(--text-body)] text-brand-forest">
              {postcode ? (
                <>
                  <span className="font-semibold">{postcode}</span>
                  <span className="text-brand-moss"> — tap to change</span>
                </>
              ) : (
                'Set your postcode for local stores'
              )}
            </span>
          </button>
        )}
      </div>

      {/* Preferred store selector */}
      <div className="mb-4">
        <button
          onClick={() => setShowStorePicker(!showStorePicker)}
          className="w-full flex items-center gap-3 p-3 rounded-xl bg-white border border-brand-sage/20 hover:border-brand-forest transition-colors"
        >
          <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center', store.color)}>
            <Store className="w-4 h-4 text-white" />
          </div>
          <div className="flex-1 text-left">
            <p className="text-[length:var(--text-caption)] text-brand-moss">My supermarket</p>
            <p className="text-[length:var(--text-body)] font-semibold text-brand-forest">{store.name}</p>
          </div>
          <ChevronDown className={cn('w-5 h-5 text-brand-sage transition-transform', showStorePicker && 'rotate-180')} />
        </button>

        {showStorePicker && (
          <div className="mt-2 bg-white rounded-xl border border-brand-sage/10 shadow-lg overflow-hidden max-h-60 overflow-y-auto">
            {SUPERMARKETS.map((s) => (
              <button
                key={s.id}
                onClick={() => setStore(s.id)}
                className={cn(
                  'w-full flex items-center gap-3 p-3 hover:bg-brand-pale transition-colors text-left',
                  preferredStore === s.id && 'bg-brand-mint'
                )}
              >
                <div className={cn('w-6 h-6 rounded-md flex items-center justify-center', s.color)}>
                  <Store className="w-3 h-3 text-white" />
                </div>
                <span className="text-[length:var(--text-body)] text-brand-forest">{s.name}</span>
                {preferredStore === s.id && <Check className="w-4 h-4 text-brand-forest ml-auto" />}
              </button>
            ))}
          </div>
        )}

        {/* Quick links to local stores */}
        {postcode && !showStorePicker && (
          <div className="flex gap-2 mt-2">
            <a
              href={storeMapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-brand-pale text-[length:var(--text-caption)] text-brand-forest hover:bg-brand-mint transition-colors"
            >
              <MapPin className="w-3.5 h-3.5" />
              {store.name} near {postcode}
            </a>
            <a
              href={allStoresMapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-brand-pale text-[length:var(--text-caption)] text-brand-forest hover:bg-brand-mint transition-colors"
            >
              <MapPin className="w-3.5 h-3.5" />
              All stores near {postcode}
            </a>
          </div>
        )}
      </div>

      {/* Suggestions based on past meals */}
      {suggestions.length > 0 && (
        <div className="mb-4">
          <div className="flex items-center gap-1.5 mb-2">
            <Sparkles className="w-4 h-4 text-semantic-amber" />
            <p className="text-[length:var(--text-caption)] font-semibold text-brand-moss">
              Based on your meals
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((name) => (
              <button
                key={name}
                onClick={() => addSuggestion(name)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-semantic-amber-bg text-[length:var(--text-caption)] text-brand-forest hover:bg-semantic-amber/20 transition-colors"
              >
                <Plus className="w-3 h-3" />
                {name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Add item */}
      <div className="flex gap-2 mb-4">
        <input
          type="text"
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addItem()}
          placeholder="Add an item..."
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

      {/* Import buttons */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={importFromMealPlan}
          className="flex-1 text-[length:var(--text-caption)] text-brand-moss py-2 px-3 rounded-lg bg-brand-pale hover:bg-brand-mint transition-colors"
        >
          + From meal plan
        </button>
        <button
          onClick={importFromRecipes}
          className="flex-1 text-[length:var(--text-caption)] text-brand-moss py-2 px-3 rounded-lg bg-brand-pale hover:bg-brand-mint transition-colors"
        >
          + From last recipes
        </button>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-12">
          <ShoppingCart className="w-12 h-12 text-brand-sage mx-auto mb-3" />
          <p className="text-brand-moss mb-1">Your list is empty</p>
          <p className="text-[length:var(--text-caption)] text-brand-sage">
            Add items or import from your meal plan
          </p>
        </div>
      ) : (
        <>
          {/* Grouped unchecked items */}
          {categoryOrder.map((cat) => {
            const catItems = grouped[cat];
            if (!catItems || catItems.length === 0) return null;
            return (
              <div key={cat} className="mb-4">
                <p className="text-[length:var(--text-caption)] font-semibold text-brand-moss mb-2 uppercase tracking-wider">
                  {cat}
                </p>
                <div className="space-y-1.5">
                  {catItems.map((item) => (
                    <div
                      key={item.name}
                      className="flex items-center gap-3 p-3 rounded-xl bg-white border border-brand-sage/10"
                    >
                      <button
                        onClick={() => toggleItem(item.name)}
                        className="w-5 h-5 rounded-md border-2 border-brand-sage flex items-center justify-center flex-shrink-0 hover:border-brand-forest"
                      />
                      <span className="flex-1 text-[length:var(--text-body)] text-brand-forest">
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
              </div>
            );
          })}

          {/* Checked items */}
          {checked.length > 0 && (
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-[length:var(--text-caption)] font-semibold text-brand-sage uppercase tracking-wider">
                  Done ({checked.length})
                </p>
                <button
                  onClick={clearChecked}
                  className="text-[length:var(--text-caption)] text-semantic-red hover:underline"
                >
                  Clear
                </button>
              </div>
              <div className="space-y-1.5">
                {checked.map((item) => (
                  <div
                    key={item.name}
                    className="flex items-center gap-3 p-3 rounded-xl bg-white/50 border border-brand-sage/5"
                  >
                    <button
                      onClick={() => toggleItem(item.name)}
                      className="w-5 h-5 rounded-md border-2 bg-brand-forest border-brand-forest flex items-center justify-center flex-shrink-0"
                    >
                      <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </button>
                    <span className="flex-1 text-[length:var(--text-body)] text-brand-sage line-through">
                      {item.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Go to store */}
          <a
            href={storeMapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="block"
          >
            <Button fullWidth variant="primary">
              <MapPin className="w-4 h-4" />
              Find {store.name} {postcode ? `near ${postcode}` : 'near me'}
            </Button>
          </a>
        </>
      )}
    </AppShell>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Calendar, ShoppingCart, Trash2, Plus, MapPin, Flame } from 'lucide-react';
import AppShell from '@/components/layout/AppShell';
import PageTitle from '@/components/shared/PageTitle';
import Button from '@/components/shared/Button';
import { cn } from '@/lib/utils';
import type { Recipe } from '@/types/recipe';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

interface MealPlan {
  [day: string]: Recipe | null;
}

interface ShoppingItem {
  name: string;
  checked: boolean;
}

export default function MealPlanPage() {
  const router = useRouter();
  const [plan, setPlan] = useState<MealPlan>(() => {
    const empty: MealPlan = {};
    DAYS.forEach((d) => (empty[d] = null));
    return empty;
  });
  const [showShoppingList, setShowShoppingList] = useState(false);
  const [shoppingList, setShoppingList] = useState<ShoppingItem[]>([]);
  const [showStores, setShowStores] = useState(false);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  // Load saved plan
  useEffect(() => {
    const stored = localStorage.getItem('mealPlan');
    if (stored) setPlan(JSON.parse(stored));
  }, []);

  const savePlan = (updated: MealPlan) => {
    setPlan(updated);
    localStorage.setItem('mealPlan', JSON.stringify(updated));
  };

  // Add recipe from session to a day
  const assignRecipeToDay = (day: string) => {
    const stored = sessionStorage.getItem('recipes');
    if (!stored) {
      // No recipes available — go scan
      setSelectedDay(day);
      router.push('/scan');
      return;
    }
    const recipes: Recipe[] = JSON.parse(stored);
    if (recipes.length === 0) {
      router.push('/scan');
      return;
    }
    // Pick first unassigned recipe, or cycle
    const assigned = Object.values(plan).filter(Boolean).map((r) => r!.id);
    const available = recipes.filter((r) => !assigned.includes(r.id));
    const recipe = available[0] || recipes[0];
    savePlan({ ...plan, [day]: recipe });
  };

  const removeFromDay = (day: string) => {
    savePlan({ ...plan, [day]: null });
  };

  // Generate shopping list from meal plan
  const generateShoppingList = () => {
    const allIngredients = new Map<string, boolean>();
    Object.values(plan).forEach((recipe) => {
      if (!recipe) return;
      recipe.ingredients_used.forEach((ing) => {
        if (!allIngredients.has(ing.toLowerCase())) {
          allIngredients.set(ing.toLowerCase(), false);
        }
      });
    });

    // Check pantry items
    const pantryRaw = localStorage.getItem('pantry');
    const pantryItems = pantryRaw
      ? (JSON.parse(pantryRaw) as { name: string }[]).map((p) => p.name.toLowerCase())
      : [];

    const list: ShoppingItem[] = [];
    allIngredients.forEach((_, name) => {
      list.push({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        checked: pantryItems.includes(name),
      });
    });

    // Sort: unchecked first
    list.sort((a, b) => (a.checked === b.checked ? 0 : a.checked ? 1 : -1));
    setShoppingList(list);
    setShowShoppingList(true);
  };

  const toggleItem = (index: number) => {
    setShoppingList((prev) =>
      prev.map((item, i) => (i === index ? { ...item, checked: !item.checked } : item))
    );
  };

  // Calculate weekly macro totals
  const weeklyMacros = Object.values(plan).reduce(
    (acc, recipe) => {
      if (!recipe) return acc;
      return {
        calories: acc.calories + recipe.calories,
        protein: acc.protein + recipe.protein_g,
        carbs: acc.carbs + recipe.carbs_g,
        fat: acc.fat + recipe.fat_g,
      };
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  const plannedCount = Object.values(plan).filter(Boolean).length;

  // Shopping list view
  if (showShoppingList) {
    const unchecked = shoppingList.filter((i) => !i.checked).length;
    return (
      <AppShell>
        <button
          onClick={() => setShowShoppingList(false)}
          className="text-brand-moss hover:underline mb-4 text-[length:var(--text-body)]"
        >
          ← Back to meal plan
        </button>
        <PageTitle
          title="Shopping List"
          subtitle={`${unchecked} item${unchecked !== 1 ? 's' : ''} to buy`}
        />

        {/* Macro summary for the week */}
        <div className="grid grid-cols-4 gap-2 mb-4">
          <div className="bg-brand-pale rounded-xl p-2 text-center">
            <p className="text-[length:var(--text-micro)] text-brand-moss">Weekly Cal</p>
            <p className="text-[length:var(--text-body)] font-bold text-brand-forest">{weeklyMacros.calories}</p>
          </div>
          <div className="bg-brand-pale rounded-xl p-2 text-center">
            <p className="text-[length:var(--text-micro)] text-brand-moss">Protein</p>
            <p className="text-[length:var(--text-body)] font-bold text-brand-forest">{weeklyMacros.protein}g</p>
          </div>
          <div className="bg-brand-pale rounded-xl p-2 text-center">
            <p className="text-[length:var(--text-micro)] text-brand-moss">Carbs</p>
            <p className="text-[length:var(--text-body)] font-bold text-brand-forest">{weeklyMacros.carbs}g</p>
          </div>
          <div className="bg-brand-pale rounded-xl p-2 text-center">
            <p className="text-[length:var(--text-micro)] text-brand-moss">Fat</p>
            <p className="text-[length:var(--text-body)] font-bold text-brand-forest">{weeklyMacros.fat}g</p>
          </div>
        </div>

        <div className="space-y-2 mb-6">
          {shoppingList.map((item, i) => (
            <button
              key={item.name}
              onClick={() => toggleItem(i)}
              className={cn(
                'w-full flex items-center gap-3 p-3 rounded-xl bg-white border transition-all text-left',
                item.checked
                  ? 'border-brand-sage/10 opacity-50'
                  : 'border-brand-sage/20'
              )}
            >
              <div
                className={cn(
                  'w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0',
                  item.checked
                    ? 'bg-brand-forest border-brand-forest'
                    : 'border-brand-sage'
                )}
              >
                {item.checked && (
                  <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>
              <span
                className={cn(
                  'text-[length:var(--text-body)]',
                  item.checked ? 'line-through text-brand-sage' : 'text-brand-forest'
                )}
              >
                {item.name}
              </span>
            </button>
          ))}
        </div>

        <Button
          fullWidth
          variant="secondary"
          onClick={() => setShowStores(!showStores)}
        >
          <MapPin className="w-4 h-4" />
          {showStores ? 'Hide nearby stores' : 'Find nearby supermarkets'}
        </Button>

        {showStores && (
          <div className="mt-4 bg-white rounded-2xl border border-brand-sage/10 p-4">
            <p className="text-[length:var(--text-caption)] text-brand-moss mb-3">
              Tap to open in Maps
            </p>
            <div className="space-y-2">
              {[
                { name: 'Tesco', query: 'Tesco' },
                { name: 'Sainsbury\'s', query: 'Sainsburys' },
                { name: 'Aldi', query: 'Aldi' },
                { name: 'Lidl', query: 'Lidl' },
                { name: 'Asda', query: 'Asda' },
                { name: 'M&S Food', query: 'M%26S+Food' },
              ].map((store) => (
                <a
                  key={store.name}
                  href={`https://www.google.com/maps/search/${store.query}+near+me`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3 rounded-xl bg-brand-pale hover:bg-brand-mint transition-colors"
                >
                  <MapPin className="w-4 h-4 text-brand-forest flex-shrink-0" />
                  <span className="text-[length:var(--text-body)] font-medium text-brand-forest">
                    {store.name} near me
                  </span>
                </a>
              ))}
            </div>
          </div>
        )}
      </AppShell>
    );
  }

  return (
    <AppShell>
      <PageTitle title="Meal Plan" subtitle="Plan your week" />

      {/* Weekly macro summary */}
      {plannedCount > 0 && (
        <div className="flex items-center gap-2 mb-4 p-3 bg-brand-pale rounded-xl">
          <Flame className="w-4 h-4 text-semantic-amber" />
          <span className="text-[length:var(--text-caption)] text-brand-forest">
            <strong>{weeklyMacros.calories}</strong> cal · <strong>{weeklyMacros.protein}g</strong> protein · <strong>{weeklyMacros.carbs}g</strong> carbs · <strong>{weeklyMacros.fat}g</strong> fat this week
          </span>
        </div>
      )}

      <div className="space-y-2 mb-6">
        {DAYS.map((day) => {
          const recipe = plan[day];
          return (
            <div
              key={day}
              className="bg-white rounded-xl border border-brand-sage/10 p-3 flex items-center gap-3"
            >
              <span className="text-[length:var(--text-body)] font-bold text-brand-forest w-10">
                {day}
              </span>
              {recipe ? (
                <div className="flex-1 flex items-center gap-2 min-w-0">
                  <span className="text-lg">{recipe.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-[length:var(--text-body)] text-brand-forest truncate font-medium">
                      {recipe.title}
                    </p>
                    <p className="text-[length:var(--text-micro)] text-brand-moss">
                      {recipe.calories} cal · {recipe.protein_g}g P
                    </p>
                  </div>
                  <button
                    onClick={() => removeFromDay(day)}
                    className="w-8 h-8 rounded-lg hover:bg-semantic-red-bg flex items-center justify-center flex-shrink-0"
                  >
                    <Trash2 className="w-4 h-4 text-brand-sage hover:text-semantic-red" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => assignRecipeToDay(day)}
                  className="flex-1 flex items-center gap-2 text-brand-sage hover:text-brand-forest py-1"
                >
                  <Plus className="w-4 h-4" />
                  <span className="text-[length:var(--text-caption)]">Add meal</span>
                </button>
              )}
            </div>
          );
        })}
      </div>

      {plannedCount > 0 && (
        <Button fullWidth onClick={generateShoppingList}>
          <ShoppingCart className="w-4 h-4" />
          Shopping list ({plannedCount} meal{plannedCount !== 1 ? 's' : ''})
        </Button>
      )}

      {plannedCount === 0 && (
        <div className="text-center py-6">
          <Calendar className="w-12 h-12 text-brand-sage mx-auto mb-3" />
          <p className="text-brand-moss mb-1">No meals planned yet</p>
          <p className="text-[length:var(--text-caption)] text-brand-sage mb-4">
            Scan your fridge first, then add recipes to your week
          </p>
          <Button onClick={() => router.push('/scan')}>
            Scan my fridge
          </Button>
        </div>
      )}
    </AppShell>
  );
}

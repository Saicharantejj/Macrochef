import { Card } from "@/components/ui/card";
import { clamp } from "@/lib/utils";
import type { MacroSet } from "@/types/domain";

function MacroProgressBar({
  label,
  target,
  consumed,
  colorClass,
}: {
  label: string;
  target: number;
  consumed: number;
  colorClass: string;
}) {
  const remaining = Math.max(0, target - consumed);
  const width = target === 0 ? 0 : clamp((consumed / target) * 100, 0, 100);
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm">
        <span className="font-medium text-gray-900">{label}</span>
        <span className="text-gray-600">
          {consumed} / {target}
        </span>
      </div>
      <div className="h-2.5 w-full rounded-full bg-gray-200">
        <div className={`h-2.5 rounded-full ${colorClass}`} style={{ width: `${width}%` }} />
      </div>
      <p className="mt-1 text-xs text-gray-500">{remaining} remaining</p>
    </div>
  );
}

export function MacroProgressCard({
  target,
  consumed,
  remaining,
}: {
  target: MacroSet;
  consumed: MacroSet;
  remaining: MacroSet;
}) {
  return (
    <Card>
      <h3 className="mb-3 text-base font-semibold text-gray-900">Today&apos;s Macros</h3>
      <div className="space-y-3">
        <MacroProgressBar
          label="Calories"
          target={target.calories}
          consumed={consumed.calories}
          colorClass="bg-brand-600"
        />
        <MacroProgressBar
          label="Protein"
          target={target.protein}
          consumed={consumed.protein}
          colorClass="bg-error-600"
        />
        <MacroProgressBar
          label="Carbs"
          target={target.carbs}
          consumed={consumed.carbs}
          colorClass="bg-warning-500"
        />
        <MacroProgressBar
          label="Fat"
          target={target.fat}
          consumed={consumed.fat}
          colorClass="bg-success-600"
        />
      </div>
      <div className="mt-4 rounded-lg bg-gray-50 p-3">
        <p className="text-sm text-gray-800">
          You have <strong>{remaining.calories} cal</strong> left today
        </p>
        <p className="mt-1 text-xs text-gray-600">
          {remaining.protein}g P | {remaining.carbs}g C | {remaining.fat}g F
        </p>
      </div>
    </Card>
  );
}

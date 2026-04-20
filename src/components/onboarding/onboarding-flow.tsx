"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { GOAL_MACRO_PRESETS, EQUIPMENT_OPTIONS } from "@/lib/constants";
import { macroPercentages } from "@/lib/macro";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useAppStore } from "@/store/app-store";
import type {
  EatingPattern,
  EquipmentType,
  GoalType,
  SkillLevel,
  SpecificDiet,
  TimeAvailable,
  UserRestriction,
} from "@/types/domain";

interface OnboardingValues {
  name: string;
  goal: GoalType;
  specificDiet: SpecificDiet;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  timeAvailable: TimeAvailable;
  eatingPattern: EatingPattern;
  skillLevel: SkillLevel;
  equipment: EquipmentType[];
  allergyInput: string;
  religiousInput: string;
  preferenceInput: string;
  householdSize: number;
  budgetConscious: boolean;
}

const TOTAL_STEPS = 8;

export function OnboardingFlow() {
  const router = useRouter();
  const profile = useAppStore((state) => state.profile);
  const completeOnboarding = useAppStore((state) => state.completeOnboarding);
  const [step, setStep] = useState(1);

  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<OnboardingValues>({
    defaultValues: {
      name: profile.name,
      goal: profile.goal,
      specificDiet: profile.specificDiet,
      calories: profile.dailyMacros.calories,
      protein: profile.dailyMacros.protein,
      carbs: profile.dailyMacros.carbs,
      fat: profile.dailyMacros.fat,
      timeAvailable: profile.timeAvailable,
      eatingPattern: profile.eatingPattern,
      skillLevel: profile.skillLevel,
      equipment: profile.equipment,
      allergyInput: "",
      religiousInput: "",
      preferenceInput: "",
      householdSize: profile.householdSize,
      budgetConscious: profile.budgetConscious,
    },
  });

  const goal = useWatch({ control, name: "goal" });
  const calories = useWatch({ control, name: "calories" });
  const protein = useWatch({ control, name: "protein" });
  const carbs = useWatch({ control, name: "carbs" });
  const fat = useWatch({ control, name: "fat" });
  const selectedEquipment = useWatch({ control, name: "equipment" }) || [];
  const percentages = useMemo(
    () =>
      macroPercentages({
        calories,
        protein,
        carbs,
        fat,
      }),
    [calories, protein, carbs, fat],
  );

  const onSubmit = handleSubmit(async (values) => {
    const restrictions: UserRestriction[] = [];

    values.allergyInput
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)
      .forEach((value) =>
        restrictions.push({ restrictionType: "allergy", restrictionValue: value }),
      );

    values.religiousInput
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)
      .forEach((value) =>
        restrictions.push({ restrictionType: "religious", restrictionValue: value }),
      );

    values.preferenceInput
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)
      .forEach((value) =>
        restrictions.push({ restrictionType: "preference", restrictionValue: value }),
      );

    completeOnboarding({
      name: values.name || "Chef",
      goal: values.goal,
      specificDiet: values.goal === "specific_diet" ? values.specificDiet : null,
      dailyMacros: {
        calories: values.calories,
        protein: values.protein,
        carbs: values.carbs,
        fat: values.fat,
      },
      timeAvailable: values.timeAvailable,
      eatingPattern: values.eatingPattern,
      skillLevel: values.skillLevel,
      equipment: values.equipment,
      restrictions,
      householdSize: values.householdSize,
      budgetConscious: values.budgetConscious,
    });

    router.push("/dashboard");
  });

  const nextStep = () => setStep((current) => Math.min(TOTAL_STEPS, current + 1));
  const previousStep = () => setStep((current) => Math.max(1, current - 1));

  return (
    <Card className="mx-auto max-w-3xl p-5 sm:p-7">
      <div className="mb-6">
        <div className="mb-2 flex items-center justify-between text-sm text-gray-600">
          <p>Step {step} of {TOTAL_STEPS}</p>
          <p>{Math.round((step / TOTAL_STEPS) * 100)}%</p>
        </div>
        <div className="h-2 w-full rounded-full bg-gray-200">
          <div
            className="h-2 rounded-full bg-brand-600 transition-all"
            style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
          />
        </div>
      </div>

      <form onSubmit={onSubmit} className="space-y-6">
        {step === 1 ? (
          <section>
            <h1 className="text-2xl font-bold text-gray-900">
              Welcome to MacroChef
            </h1>
            <p className="mt-1 text-gray-600">
              We&apos;ll make hitting your macros automatic.
            </p>
            <div className="mt-4">
              <label htmlFor="name" className="mb-1 block text-sm font-medium text-gray-700">
                What should we call you?
              </label>
              <Input
                id="name"
                placeholder="Chef"
                {...register("name", { required: "Name is required" })}
              />
              {errors.name ? <p className="mt-1 text-xs text-error-600">{errors.name.message}</p> : null}
            </div>
          </section>
        ) : null}

        {step === 2 ? (
          <section>
            <h2 className="text-2xl font-bold text-gray-900">What&apos;s your goal?</h2>
            <div className="mt-4 grid gap-2">
              <label className="rounded-lg border border-gray-300 p-3">
                <input type="radio" className="mr-2" value="build_muscle" {...register("goal")} />
                🏋️ Build muscle
              </label>
              <label className="rounded-lg border border-gray-300 p-3">
                <input type="radio" className="mr-2" value="lose_fat" {...register("goal")} />
                🔥 Lose fat
              </label>
              <label className="rounded-lg border border-gray-300 p-3">
                <input type="radio" className="mr-2" value="maintain" {...register("goal")} />
                ⚖️ Maintain & eat healthy
              </label>
              <label className="rounded-lg border border-gray-300 p-3">
                <input type="radio" className="mr-2" value="specific_diet" {...register("goal")} />
                🥗 Specific diet
              </label>
            </div>
            {goal === "specific_diet" ? (
              <div className="mt-3">
                <Select {...register("specificDiet")}>
                  <option value="keto">Keto</option>
                  <option value="vegan">Vegan</option>
                  <option value="paleo">Paleo</option>
                </Select>
              </div>
            ) : null}
            <Button
              variant="link"
              className="px-0"
              onClick={() => {
                const preset = GOAL_MACRO_PRESETS[goal];
                setValue("calories", preset.calories);
                setValue("protein", preset.protein);
                setValue("carbs", preset.carbs);
                setValue("fat", preset.fat);
              }}
            >
              Apply AI macro preset for this goal
            </Button>
          </section>
        ) : null}

        {step === 3 ? (
          <section>
            <h2 className="text-2xl font-bold text-gray-900">Let&apos;s set your macros</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Calories</label>
                <Input type="number" min={1200} max={4000} {...register("calories", { valueAsNumber: true })} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Protein (g)</label>
                <Input type="number" min={50} max={300} {...register("protein", { valueAsNumber: true })} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Carbs (g)</label>
                <Input type="number" min={50} max={400} {...register("carbs", { valueAsNumber: true })} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Fat (g)</label>
                <Input type="number" min={30} max={150} {...register("fat", { valueAsNumber: true })} />
              </div>
            </div>
            <p className="mt-3 rounded-lg bg-gray-50 p-3 text-sm text-gray-700">
              Macro split: {percentages.protein}% P / {percentages.carbs}% C / {percentages.fat}% F
            </p>
          </section>
        ) : null}

        {step === 4 ? (
          <section>
            <h2 className="text-2xl font-bold text-gray-900">How much time do you have to cook?</h2>
            <div className="mt-4 grid gap-2">
              <label className="rounded-lg border border-gray-300 p-3">
                <input type="radio" className="mr-2" value="15min" {...register("timeAvailable")} />
                ⚡ 15 minutes or less
              </label>
              <label className="rounded-lg border border-gray-300 p-3">
                <input type="radio" className="mr-2" value="30min" {...register("timeAvailable")} />
                🕐 30 minutes is fine
              </label>
              <label className="rounded-lg border border-gray-300 p-3">
                <input type="radio" className="mr-2" value="1hr" {...register("timeAvailable")} />
                👨‍🍳 1+ hour
              </label>
              <label className="rounded-lg border border-gray-300 p-3">
                <input type="radio" className="mr-2" value="meal_prep" {...register("timeAvailable")} />
                📦 Meal prep mode
              </label>
            </div>
          </section>
        ) : null}

        {step === 5 ? (
          <section>
            <h2 className="text-2xl font-bold text-gray-900">How do you like to eat?</h2>
            <div className="mt-4 grid gap-2">
              <label className="rounded-lg border border-gray-300 p-3">
                <input type="radio" className="mr-2" value="same_daily" {...register("eatingPattern")} />
                🔄 Same meals every day
              </label>
              <label className="rounded-lg border border-gray-300 p-3">
                <input type="radio" className="mr-2" value="weekly_rotation" {...register("eatingPattern")} />
                📅 Weekly rotation
              </label>
              <label className="rounded-lg border border-gray-300 p-3">
                <input type="radio" className="mr-2" value="variety" {...register("eatingPattern")} />
                🎲 Mix it up
              </label>
              <label className="rounded-lg border border-gray-300 p-3">
                <input type="radio" className="mr-2" value="spontaneous" {...register("eatingPattern")} />
                🍽️ Depends on mood
              </label>
            </div>
          </section>
        ) : null}

        {step === 6 ? (
          <section>
            <h2 className="text-2xl font-bold text-gray-900">Kitchen setup</h2>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {EQUIPMENT_OPTIONS.map((option) => {
                return (
                  <Checkbox
                    key={option.value}
                    label={option.label}
                    checked={selectedEquipment.includes(option.value)}
                    onChange={(event) => {
                      const next = event.target.checked
                        ? [...selectedEquipment, option.value]
                        : selectedEquipment.filter((value) => value !== option.value);
                      setValue("equipment", next);
                    }}
                  />
                );
              })}
            </div>
            <div className="mt-4">
              <label className="mb-1 block text-sm font-medium text-gray-700">Skill level</label>
              <Select {...register("skillLevel")}>
                <option value="beginner">Beginner</option>
                <option value="comfortable">Comfortable</option>
                <option value="advanced">Advanced</option>
              </Select>
            </div>
          </section>
        ) : null}

        {step === 7 ? (
          <section>
            <h2 className="text-2xl font-bold text-gray-900">Any foods you avoid?</h2>
            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Allergies (comma-separated)
                </label>
                <Input placeholder="nuts, shellfish" {...register("allergyInput")} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Religious restrictions
                </label>
                <Input placeholder="no pork, halal" {...register("religiousInput")} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Personal preferences
                </label>
                <Input placeholder="no mushrooms, no fish" {...register("preferenceInput")} />
              </div>
              <Checkbox label="Budget conscious" {...register("budgetConscious")} />
            </div>
          </section>
        ) : null}

        {step === 8 ? (
          <section>
            <h2 className="text-2xl font-bold text-gray-900">Who are you cooking for?</h2>
            <div className="mt-4 max-w-xs">
              <label className="mb-1 block text-sm font-medium text-gray-700">Household size</label>
              <Input
                type="number"
                min={1}
                max={10}
                {...register("householdSize", { valueAsNumber: true })}
              />
            </div>
            <p className="mt-3 text-sm text-gray-600">
              Complete setup to start daily prescriptions.
            </p>
          </section>
        ) : null}

        <div className="flex items-center justify-between pt-2">
          <Button variant="outline" onClick={previousStep} disabled={step === 1 || isSubmitting}>
            Back
          </Button>
          {step < TOTAL_STEPS ? (
            <Button onClick={nextStep}>Next</Button>
          ) : (
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : "Complete Onboarding"}
            </Button>
          )}
        </div>
      </form>
    </Card>
  );
}

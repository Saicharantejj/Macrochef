import { Card } from "@/components/ui/card";

export function StreakCard({ streakDays }: { streakDays: number }) {
  return (
    <Card className="bg-gradient-to-r from-orange-500 to-pink-500 text-white">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm opacity-90">Current Streak</p>
          <h2 className="text-4xl font-bold">{streakDays} days 🔥</h2>
        </div>
        <div className="text-right">
          <p className="text-sm opacity-90">Keep it up!</p>
          {streakDays >= 7 ? <p className="text-xs">You&apos;re on fire! 💪</p> : null}
        </div>
      </div>
      <div className="mt-4 grid grid-cols-7 gap-1">
        {Array.from({ length: 7 }).map((_, index) => {
          const active = index < Math.min(streakDays, 7);
          return (
            <div
              key={index}
              className={`h-2 rounded ${active ? "bg-white" : "bg-white/30"}`}
            />
          );
        })}
      </div>
    </Card>
  );
}

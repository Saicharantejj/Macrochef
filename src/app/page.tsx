import Link from "next/link";
import { Card } from "@/components/ui/card";

export default function Home() {
  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-gradient-to-r from-brand-600 to-brand-800 p-6 text-white">
        <h1 className="text-3xl font-bold">MacroChef 2.0</h1>
        <p className="mt-2 max-w-2xl text-brand-50">
          Prescriptive nutrition execution. You get what to eat today, matched to macros, inventory, and behavior.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/signup" className="rounded-lg bg-white px-4 py-2 font-semibold text-brand-700">
            Create account
          </Link>
          <Link href="/login" className="rounded-lg border border-white/40 px-4 py-2 font-semibold text-white">
            Login
          </Link>
        </div>
      </section>
      <section className="grid gap-4 md:grid-cols-3">
        {[
          "Onboarding in 8 guided steps",
          "Daily prescribed recipe and macro tracking",
          "Inventory-aware recommendations with behavioral learning",
        ].map((item) => (
          <Card key={item}>
            <p className="text-sm font-medium text-gray-900">{item}</p>
          </Card>
        ))}
      </section>
    </div>
  );
}

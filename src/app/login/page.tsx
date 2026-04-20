import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";

export default function LoginPage() {
  return (
    <div className="py-6">
      <AuthForm mode="login" />
      <p className="mt-3 text-center text-sm text-gray-600">
        No account?{" "}
        <Link href="/signup" className="font-semibold text-brand-700">
          Sign up
        </Link>
      </p>
    </div>
  );
}

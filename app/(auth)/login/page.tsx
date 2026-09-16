import { Suspense } from "react";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata = {
  title: "Log in",
};

function showOAuthProviders(): boolean {
  return Boolean(process.env.AUTH_GOOGLE_ID || process.env.AUTH_GITHUB_ID);
}

export default function LoginPage() {
  return (
    <>
      <h1 className="text-center text-2xl font-bold tracking-tight mb-3">
        Welcome back
      </h1>
      <p className="mt-2 text-center text-sm text-zinc-400">
        Sign in to rate, review and manage your watchlist.
      </p>
      <div className="mt-8">
        <Suspense>
          <LoginForm showOAuth={showOAuthProviders()} />
        </Suspense>
      </div>
      <p className="mt-6 text-center text-sm text-zinc-500">
        Don&apos;t have an account?{" "}
        <a href="/register" className="font-medium text-brand hover:underline">
          Sign up
        </a>
      </p>
    </>
  );
}
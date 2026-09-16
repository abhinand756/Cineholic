import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata = {
  title: "Create account",
};

export default function RegisterPage() {
  return (
    <>
      <h1 className="text-center text-2xl font-bold tracking-tight mb-3">
        Create your account
      </h1>
      <p className="mt-2 text-center text-sm text-zinc-400">
        Join Cineholic to start rating and reviewing movies.
      </p>
      <div className="mt-8">
        <RegisterForm />
      </div>
      <p className="mt-6 text-center text-sm text-zinc-500">
        Already have an account?{" "}
        <a href="/login" className="font-medium text-brand hover:underline">
          Log in
        </a>
      </p>
    </>
  );
}
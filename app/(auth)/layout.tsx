import Link from "next/link";
import { Clapperboard } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md space-y-8">
        <Link href="/" className="flex items-center justify-center gap-2.5">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand shadow-xl shadow-brand/25">
            <Clapperboard className="h-6 w-6 text-white" />
          </span>
          <span className="text-2xl font-extrabold tracking-tight">
            Cine<span className="text-brand">holic</span>
          </span>
        </Link>
        {children}
      </div>
    </div>
  );
}
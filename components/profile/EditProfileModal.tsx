"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Check, KeyRound, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { cn } from "@/lib/utils";

type Tab = "profile" | "password";

const inputClass =
  "w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-white outline-none focus:border-brand/50 focus:ring-2 focus:ring-brand/10";

export function EditProfileModal({
  initialName,
}: {
  initialName: string | null;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("profile");

  const [name, setName] = useState(initialName ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pwSaving, setPwSaving] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);
  const [pwSaved, setPwSaved] = useState(false);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim() || null }),
      });
      if (res.ok) {
        setSaved(true);
        setTimeout(() => {
          setOpen(false);
          setSaved(false);
          router.refresh();
        }, 900);
      } else {
        const err = await res.json();
        setError(err.error ?? "Failed to save");
      }
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError(null);
    setPwSaved(false);

    if (next.length < 6) {
      setPwError("New password must be at least 6 characters.");
      return;
    }
    if (next !== confirm) {
      setPwError("Passwords don't match.");
      return;
    }

    setPwSaving(true);
    try {
      const res = await fetch("/api/profile/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: current, newPassword: next }),
      });
      if (res.ok) {
        setPwSaved(true);
        setCurrent("");
        setNext("");
        setConfirm("");
      } else {
        const err = await res.json();
        setPwError(err.error ?? "Failed to change password");
      }
    } finally {
      setPwSaving(false);
    }
  };

  const trigger = (
    <button
      type="button"
      onClick={() => setOpen((o) => !o)}
      className="absolute right-4 top-4 flex items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-3.5 py-1.5 text-sm font-medium text-white backdrop-blur-md transition-colors hover:bg-black/60"
    >
      <KeyRound className="h-3.5 w-3.5" />
      Edit profile
    </button>
  );

  return (
    <>
      {trigger}
      <Modal open={open} onClose={() => setOpen(false)} title="Edit profile">
        <div className="flex gap-1 border-b border-line px-6 pt-4">
          <TabButton active={tab === "profile"} onClick={() => setTab("profile")}>
            Profile
          </TabButton>
          <TabButton active={tab === "password"} onClick={() => setTab("password")}>
            <KeyRound className="h-4 w-4" />
            Password
          </TabButton>
        </div>

        {tab === "profile" ? (
          <form onSubmit={saveProfile} className="space-y-5 px-6 py-5">
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-zinc-500">
                Display name
              </span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                maxLength={40}
                className={inputClass}
              />
            </label>

            {error && <p className="text-sm text-red-400">{error}</p>}

            <div className="flex items-center gap-3">
              <Button type="submit" size="sm" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                {saving ? "Saving…" : "Save changes"}
              </Button>
              {saved && (
                <span className="flex items-center gap-1.5 text-sm font-medium text-emerald-400">
                  <Check className="h-4 w-4" /> Saved
                </span>
              )}
              <Button
                variant="ghost"
                size="sm"
                type="button"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
            </div>
          </form>
        ) : (
          <form onSubmit={changePassword} className="space-y-4 px-6 py-5">
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-zinc-500">
                Current password
              </span>
              <input
                type="password"
                value={current}
                onChange={(e) => setCurrent(e.target.value)}
                required
                className={inputClass}
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-zinc-500">
                New password
              </span>
              <input
                type="password"
                value={next}
                onChange={(e) => setNext(e.target.value)}
                required
                className={inputClass}
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-zinc-500">
                Confirm new password
              </span>
              <input
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
                className={inputClass}
              />
            </label>

            {pwError && <p className="text-sm text-red-400">{pwError}</p>}

            <div className="flex items-center gap-3">
              <Button type="submit" size="sm" disabled={pwSaving}>
                {pwSaving && <Loader2 className="h-4 w-4 animate-spin" />}
                {pwSaving ? "Updating…" : "Update password"}
              </Button>
              {pwSaved && (
                <span className="flex items-center gap-1.5 text-sm font-medium text-emerald-400">
                  <Check className="h-4 w-4" /> Password updated
                </span>
              )}
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "-mb-px flex items-center gap-1.5 border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors",
        active
          ? "border-brand text-white"
          : "border-transparent text-zinc-500 hover:text-zinc-300"
      )}
    >
      {children}
    </button>
  );
}
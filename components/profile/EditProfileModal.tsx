"use client";

import {
  cloneElement,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { Check, ImagePlus, KeyRound, Loader2, Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { resizeImage } from "@/lib/resize-image";
import { cn } from "@/lib/utils";

type Tab = "profile" | "password";

const inputClass =
  "w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-white outline-none focus:border-brand/50 focus:ring-2 focus:ring-brand/10";

export function EditProfileModal({
  initialName,
  initialImage,
  initialCoverImage,
  children,
}: {
  initialName: string | null;
  initialImage: string | null;
  initialCoverImage: string | null;
  children: ReactElement<{ onClick?: () => void }>;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("profile");

  const [name, setName] = useState(initialName ?? "");
  const [image, setImage] = useState<string | null>(initialImage);
  const [coverImage, setCoverImage] = useState<string | null>(initialCoverImage);
  const [imageBusy, setImageBusy] = useState(false);
  const [coverBusy, setCoverBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pwSaving, setPwSaving] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);
  const [pwSaved, setPwSaved] = useState(false);

  const imageInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  const pickImage = async (file: File | undefined, kind: "image" | "cover") => {
    if (!file) return;
    if (kind === "image") setImageBusy(true);
    else setCoverBusy(true);
    try {
      const dataUrl = await resizeImage(file, {
        maxWidth: kind === "image" ? 400 : 1600,
        maxHeight: kind === "image" ? 400 : 400,
      });
      if (kind === "image") setImage(dataUrl);
      else setCoverImage(dataUrl);
    } catch {
      setError("Could not process that image.");
    } finally {
      if (kind === "image") setImageBusy(false);
      else setCoverBusy(false);
    }
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim() || null,
          image: image && image.trim() ? image.trim() : null,
          coverImage: coverImage && coverImage.trim() ? coverImage.trim() : null,
        }),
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

  const trigger = cloneElement(children, {
    onClick: () => setOpen((o) => !o),
  });

  return (
    <>
      {trigger}
      <Modal open={open} onClose={() => setOpen(false)} title="Edit profile">
        {/* Tabs */}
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
            {/* Cover */}
            <div>
              <span className="mb-1.5 block text-xs font-medium text-zinc-500">
                Cover image
              </span>
              <div className="group relative h-28 overflow-hidden rounded-2xl border border-line bg-surface-2">
                {coverImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={coverImage}
                    alt="Cover preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="h-full w-full bg-gradient-to-r from-brand/25 via-brand/5 to-accent/10" />
                )}
                <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                  <Button
                    type="button"
                    variant="glass"
                    size="sm"
                    disabled={coverBusy}
                    onClick={() => coverInputRef.current?.click()}
                  >
                    {coverBusy ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <ImagePlus className="h-4 w-4" />
                    )}
                    {coverImage ? "Change" : "Upload"}
                  </Button>
                  {coverImage && (
                    <Button
                      type="button"
                      variant="glass"
                      size="sm"
                      onClick={() => setCoverImage(null)}
                    >
                      <Trash2 className="h-4 w-4" />
                      Remove
                    </Button>
                  )}
                </div>
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    pickImage(e.target.files?.[0], "cover").finally(() => {
                      e.target.value = "";
                    })
                  }
                />
              </div>
            </div>

            <div className="flex gap-4">
              {/* Avatar */}
              <div className="shrink-0">
                <span className="mb-1.5 block text-xs font-medium text-zinc-500">
                  Profile picture
                </span>
                <div className="group relative">
                  <div className="relative h-20 w-20 overflow-hidden rounded-full border border-line bg-surface-2">
                    {image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={image}
                        alt="Profile preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand to-brand-dim text-lg font-bold text-white">
                        {(name.trim() || "")
                          .split(" ")
                          .map((n) => n[0])
                          .slice(0, 2)
                          .join("")
                          .toUpperCase() || "U"}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    aria-label="Change profile picture"
                    onClick={() => imageInputRef.current?.click()}
                    disabled={imageBusy}
                    className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full border border-line bg-surface text-zinc-300 transition-colors hover:text-white disabled:opacity-60"
                  >
                    {imageBusy ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Pencil className="h-3.5 w-3.5" />
                    )}
                  </button>
                  {image && (
                    <button
                      type="button"
                      aria-label="Remove profile picture"
                      onClick={() => setImage(null)}
                      className="absolute -left-1 -bottom-1 flex h-8 w-8 items-center justify-center rounded-full border border-line bg-surface text-red-400 transition-colors hover:text-red-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    pickImage(e.target.files?.[0], "image").finally(() => {
                      e.target.value = "";
                    })
                  }
                />
              </div>

              {/* Name */}
              <label className="block flex-1">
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
            </div>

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
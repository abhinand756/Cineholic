"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { SessionProvider, useSession } from "next-auth/react";

const UserAvatarContext = createContext<string | null>(null);

function UserAvatarProvider({ children }: { children: ReactNode }) {
  const { data: session, status } = useSession();
  const [customAvatar, setCustomAvatar] = useState<string | null>(null);
  const hasCustomImage = Boolean(session?.user?.hasCustomImage);
  const directImage = session?.user?.image ?? null;

  useEffect(() => {
    if (status !== "authenticated" || directImage || !hasCustomImage) return;
    const controller = new AbortController();
    fetch("/api/current-user", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        setCustomAvatar(data?.user?.image ?? null);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [status, directImage, hasCustomImage]);

  const resolvedAvatar =
    status === "authenticated" ? directImage ?? (hasCustomImage ? customAvatar : null) : null;

  return (
    <UserAvatarContext.Provider value={resolvedAvatar}>
      {children}
    </UserAvatarContext.Provider>
  );
}

export function useUserAvatar() {
  return useContext(UserAvatarContext);
}

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider refetchOnWindowFocus={false}>
      <UserAvatarProvider>{children}</UserAvatarProvider>
    </SessionProvider>
  );
}

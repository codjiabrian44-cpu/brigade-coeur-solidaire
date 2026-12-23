"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import type { OverviewData } from "./types";
import { AdminRole, canAccessRolePage, getRoleDef } from "@/lib/rbac";

export function resolveAdminBasePath(pathname: string): string {
  if (pathname.startsWith("/portail-bureau-bcs")) return "/portail-bureau-bcs";
  if (pathname.startsWith("/admin")) return "/admin";
  // Dedicated ADMIN_HOST subdomain maps / -> /admin and /<slug> -> /admin/<slug>
  return "";
}

export function useAdminWorkspace(requiredRole?: AdminRole) {
  const router = useRouter();
  const pathname = usePathname() || "/portail-bureau-bcs";
  const basePath = resolveAdminBasePath(pathname);

  const roleHref = useCallback(
    (slug: string) => `${basePath}/${slug}`.replace(/\/+/g, "/"),
    [basePath]
  );
  const loginHref = basePath || "/";

  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async (): Promise<void> => {
    try {
      const meRes = await fetch("/api/auth/me", { cache: "no-store" });
      if (!meRes.ok) {
        setData(null);
        return;
      }
      const meJson = await meRes.json();
      if (!meJson?.user) {
        setData(null);
        return;
      }
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      if (res.ok) {
        const json: OverviewData = await res.json();
        setData(json);
      } else {
        setData(null);
      }
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    if (!loading && !data && requiredRole) {
      router.replace(loginHref);
    }
  }, [loading, data, requiredRole, router, loginHref]);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setData(null);
    router.replace(loginHref);
  }, [router, loginHref]);

  const accessDenied = Boolean(
    data && requiredRole && !canAccessRolePage(data.session.role, requiredRole)
  );

  const userRoleDef = data ? getRoleDef(data.session.role) : null;
  const canSwitchRoles = Boolean(
    userRoleDef && (userRoleDef.code === "CTO" || userRoleDef.code === "PRESIDENT")
  );

  return {
    data,
    loading,
    refresh,
    logout,
    basePath,
    roleHref,
    loginHref,
    accessDenied,
    userRoleDef,
    canSwitchRoles,
  };
}

"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export function LogoutButton() {
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  return (
    <button
      type="button"
      id="logout-btn"
      className="btn btn-secondary btn-sm"
      onClick={handleLogout}
    >
      <LogOut size={14} />
      <span>تسجيل الخروج</span>
    </button>
  );
}

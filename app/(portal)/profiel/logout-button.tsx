"use client";

import { useState } from "react";

export function LogoutButton({ action }: { action: () => Promise<unknown> }) {
  const [loading, setLoading] = useState(false);
  async function go() {
    setLoading(true);
    await action();
  }
  return (
    <button
      type="button"
      onClick={go}
      disabled={loading}
      className="inline-flex items-center px-5 py-2.5 rounded-full border border-border hover:bg-accent transition-colors disabled:opacity-60"
    >
      {loading ? "Bezig..." : "Uitloggen"}
    </button>
  );
}

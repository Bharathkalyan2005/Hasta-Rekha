"use client";

import { useState } from "react";
import type { DevRole } from "@/lib/dev-auth";

export default function DevSignInCard({ redirectUrl }: { redirectUrl: string }) {
  const [loading, setLoading] = useState<DevRole | null>(null);
  const [error, setError] = useState("");

  if (process.env.NODE_ENV !== "development") return null;

  const signInAs = async (role: DevRole) => {
    setError("");
    setLoading(role);
    try {
      const res = await fetch("/api/dev-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      if (!res.ok) throw new Error("Sign-in failed");
      const target = role === "admin" && redirectUrl === "/" ? "/admin" : redirectUrl;
      window.location.href = target || "/";
    } catch {
      setError("Could not start local session.");
      setLoading(null);
    }
  };

  return (
    <div className="rounded-2xl border border-line bg-card p-6 shadow-sm">
      <h1 className="font-display text-3xl text-mocha">Sign in to Hasta Rekha</h1>
      <p className="mt-1 text-sm text-mocha-deep/70">
        Local development login — choose an account to continue on localhost.
      </p>

      <div className="mt-6 space-y-3">
        <button
          type="button"
          onClick={() => signInAs("customer")}
          disabled={loading !== null}
          className="w-full rounded-full bg-mocha px-5 py-3 text-sm font-semibold text-champagne transition-colors hover:bg-mocha-deep disabled:opacity-60"
        >
          {loading === "customer" ? "Signing in…" : "Continue as Customer"}
        </button>
        <button
          type="button"
          onClick={() => signInAs("admin")}
          disabled={loading !== null}
          className="w-full rounded-full border border-line bg-paper px-5 py-3 text-sm font-semibold text-mocha transition-colors hover:border-mocha/60 disabled:opacity-60"
        >
          {loading === "admin" ? "Signing in…" : "Continue as Admin"}
        </button>
      </div>

      {error && <p className="mt-4 text-sm text-red-700">{error}</p>}
    </div>
  );
}

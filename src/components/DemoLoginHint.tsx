"use client";

import { useState } from "react";

export default function DemoLoginHint() {
  const [show, setShow] = useState(true);

  if (process.env.NODE_ENV !== "development") return null;

  if (!show) return null;

  return (
    <div className="mb-6 rounded-xl border border-wine/20 bg-wine/5 p-4">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-sm font-semibold text-wine">Demo login (local only)</p>
        <button
          onClick={() => setShow(false)}
          className="text-xs text-ink/65 hover:text-wine"
        >
          Hide
        </button>
      </div>
      <div className="space-y-2 text-sm text-ink/75">
        <div>
          <p className="font-medium">Customer:</p>
          <p className="font-mono text-xs">customer+clerk_test@example.com</p>
        </div>
        <div>
          <p className="font-medium">Admin:</p>
          <p className="font-mono text-xs">admin+clerk_test@example.com</p>
        </div>
        <div>
          <p className="font-medium">Verification code:</p>
          <p className="font-mono text-xs">424242</p>
        </div>
      </div>
    </div>
  );
}

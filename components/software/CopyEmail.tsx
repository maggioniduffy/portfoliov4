"use client";
import { useEffect, useState } from "react";

export function CopyEmail({ email, labels }: { email: string; labels: { copy: string; copied: string; failed: string } }) {
  const [state, setState] = useState<"copy" | "copied" | "failed">("copy");
  useEffect(() => {
    if (state === "copy") return;
    const id = setTimeout(() => setState("copy"), 1800);
    return () => clearTimeout(id);
  }, [state]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setState("copied");
    } catch {
      setState("failed");
    }
  };
  return (
    <button type="button" className="pill solid" onClick={copy}>
      <span aria-live="polite">{labels[state]}</span>
    </button>
  );
}

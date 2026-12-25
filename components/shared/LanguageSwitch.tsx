"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { MouseEvent } from "react";
import { sectionAtMiddle } from "@/engines/shared/sections";

/** Links to this page in the other language, at the section on screen. */
export function LanguageSwitch({ href, lang, name }: { href: string; lang: string; name: string }) {
  const router = useRouter();
  const keepSection = (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const id = sectionAtMiddle(document.querySelectorAll<HTMLElement>("section[id]"))?.id;
    if (!id || id === "top") return;
    e.preventDefault();
    router.push(`${href}#${id}`);
  };
  return (
    <Link className="lang" href={href} hrefLang={lang} lang={lang} onClick={keepSection}>
      {name}
    </Link>
  );
}

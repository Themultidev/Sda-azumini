"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Sparkles } from "lucide-react";

export function KidsNav() {
  const pathname = usePathname();
  return <nav className="kids-subnav" aria-label="Kids pages"><div className="shell kids-subnav-inner">
    <Link href="/kids" className={pathname === "/kids" ? "active" : ""} aria-current={pathname === "/kids" ? "page" : undefined}><BookOpen /><span><small>Worship & learn</small>Sabbath Kids</span></Link>
    <Link href="/kids/doing" className={pathname === "/kids/doing" ? "active" : ""} aria-current={pathname === "/kids/doing" ? "page" : undefined}><Sparkles /><span><small>Show your work</small>Doing Kids</span></Link>
  </div></nav>;
}

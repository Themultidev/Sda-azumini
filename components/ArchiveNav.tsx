"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Library, Shapes, Users } from "lucide-react";

const links = [
  { href: "/archive", label: "Archive Home", detail: "Choose a collection", icon: Library, active: (path: string) => path === "/archive" },
  { href: "/archive/adults", label: "Adults Archive", detail: "Worship & community", icon: Users, active: (path: string) => path.startsWith("/archive/adults") },
  { href: "/archive/kids", label: "Kids Archive", detail: "Pictures & stories", icon: Shapes, active: (path: string) => path.startsWith("/archive/kids") },
];

export function ArchiveNav() {
  const pathname = usePathname();
  return <nav className="archive-subnav" aria-label="Archive sections"><div className="shell archive-subnav-inner">{links.map(({ href, label, detail, icon: Icon, active }) => { const current = active(pathname); return <Link key={href} href={href} className={current ? "active" : ""} aria-current={current ? "page" : undefined}><Icon /><span><small>{detail}</small>{label}</span></Link>; })}</div></nav>;
}

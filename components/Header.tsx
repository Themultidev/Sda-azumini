"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Radio, X } from "lucide-react";
import { useState } from "react";

const links = [
  ["/", "Home"], ["/adults", "Adults"], ["/kids", "Kids"], ["/archive", "Archive"], ["/live", "Live"],
];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return <header className="site-header">
    <div className="shell header-inner">
      <Link href="/" className="brand" aria-label="Seventh-day Adventist Church Azumini home">
        <Image src="/brand/adventist-logo.svg" alt="Seventh-day Adventist Church" width={180} height={48} priority />
        <span><strong>AZUMINI</strong><small>Faith · Family · Service</small></span>
      </Link>
      <button className="menu-button" onClick={() => setOpen(!open)} aria-label="Toggle navigation">{open ? <X /> : <Menu />}</button>
      <nav className={open ? "nav open" : "nav"} aria-label="Main navigation">
        {links.map(([href, label]) => { const active = pathname === href || (href !== "/" && pathname.startsWith(`${href}/`)); return <Link key={href} href={href} onClick={() => setOpen(false)} className={`${active ? "active" : ""} ${href === "/live" ? "live-link" : ""}`}>
          {href === "/live" && <Radio size={15} />} {label}
        </Link>})}
      </nav>
    </div>
  </header>;
}

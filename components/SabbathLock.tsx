"use client";

import { useEffect, useState, type ReactNode } from "react";
import { LockKeyhole } from "lucide-react";
import { isSabbathLocked } from "@/lib/sabbath";

export function SabbathLock({ children }: { children: ReactNode }) {
  const [locked, setLocked] = useState(() => isSabbathLocked());
  useEffect(() => {
    const check = () => setLocked(isSabbathLocked());
    check();
    const interval = window.setInterval(check, 30_000);
    return () => window.clearInterval(interval);
  }, []);
  return <div className={locked ? "doing-page is-locked" : "doing-page"}>
    <div className="doing-page-content" aria-hidden={locked}>{children}</div>
    {locked && <div className="sabbath-lock" role="status" aria-live="polite"><div className="lock-message"><span className="lock-icon"><LockKeyhole /></span><p>Sabbath rest in progress</p><h1>Locked till<br />after Sabbath</h1><span>Doing Kids opens again Saturday at 6:00 PM.</span></div></div>}
  </div>;
}

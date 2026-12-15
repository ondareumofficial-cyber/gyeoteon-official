"use client";

import { useEffect, useId, useState } from "react";
import { LogoLockup } from "@/components/logo";
import { NAV_ITEMS } from "@/lib/constants";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  useEffect(() => {
    if (!open) {
      return;
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header id="top" className="site-header no-print">
      <div className="wrap header-bar">
        <a href="#main" className="logo-link" aria-label="온다름 아카이브 ONDAREUM ARCHIVE, 첫 화면">
          <LogoLockup />
        </a>
        <nav className="desk-nav" aria-label="주요 메뉴">
          {NAV_ITEMS.map((item) => (
            <a key={item.href} className="nav-text" href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>
        <button
          type="button"
          className="menu-button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? "닫기" : "메뉴"}
        </button>
      </div>
      {open ? (
        <nav id={panelId} className="mobile-nav" aria-label="모바일 메뉴">
          <ul>
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a href={item.href} onClick={() => setOpen(false)}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}

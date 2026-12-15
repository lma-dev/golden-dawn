"use client";

import { Menu } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type NavLink = { id: string; label: string };

export function SiteHeader({
  brand, links, primaryLabel, menuLabel,
}: {
  brand: string;
  links: NavLink[];
  primaryLabel: string;
  menuLabel: string;
}) {
  const [solid, setSolid] = useState(false);
  const disclosure = useRef<HTMLDetailsElement>(null);
  const toggle = useRef<HTMLElement>(null);

  useEffect(() => {
    const sync = () => setSolid(window.scrollY > 24);
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("pageshow", sync);
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("pageshow", sync);
    };
  }, []);

  function closeMenu() {
    if (disclosure.current?.open) disclosure.current.open = false;
  }

  const inquire = links.find(({ id }) => id === "inquire");

  return (
    <header className="site-header" data-solid={solid} onKeyDown={(event) => {
      if (event.key === "Escape" && disclosure.current?.open) {
        closeMenu();
        toggle.current?.focus();
      }
    }}>
      <div className="container header-inner">
        <a className="wordmark" href="#top" onClick={closeMenu}>{brand}</a>
        <nav aria-label={primaryLabel} className="site-nav header-nav">
          {links.map(({ id, label }) => (
            <a key={id} href={`#${id}`} className={id === "inquire" ? "nav-inquire" : undefined}>{label}</a>
          ))}
        </nav>
        <div className="mobile-nav">
          <details ref={disclosure} className="mobile-menu">
            <summary ref={toggle}><Menu size={19} aria-hidden="true" /><span className="sr-only">{menuLabel}</span></summary>
            <nav aria-label={primaryLabel} className="mobile-menu-links">
              {links.filter(({ id }) => id !== "inquire").map(({ id, label }) => (
                <a key={id} href={`#${id}`} onClick={closeMenu}>{label}</a>
              ))}
            </nav>
          </details>
          {inquire && <a href={`#${inquire.id}`} className="nav-inquire" onClick={closeMenu}>{inquire.label}</a>}
        </div>
      </div>
    </header>
  );
}

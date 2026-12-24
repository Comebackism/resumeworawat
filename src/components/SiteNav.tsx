"use client";

import { memo, useEffect, useRef, type CSSProperties, type MouseEvent } from "react";
import { FiArrowUpRight, FiMenu, FiX } from "react-icons/fi";
import { INDEX_TABS, MAX_SPREAD, MOBILE_MENU_ITEMS } from "@/lib/bookConfig";

interface TabRailProps {
  currentSpread: number;
  hasOpened: boolean;
  onSelectSpread: (spread: number) => void;
}

export const TabRail = memo(function TabRail({
  currentSpread,
  hasOpened,
  onSelectSpread,
}: TabRailProps) {
  const isClosed = currentSpread === 0;

  const handleClick = (spread: number) => (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    onSelectSpread(spread);
  };

  return (
    <nav
      className={`tab-rail${isClosed ? " is-tucked" : ""}${hasOpened ? " is-revealed" : ""}`}
      aria-label="สารบัญบันทึก"
      aria-hidden={isClosed}
      inert={isClosed ? true : undefined}
    >
      <span className="rail-label">Index</span>
      {INDEX_TABS.map((section, index) => (
        <a
          key={section.id}
          href={section.hash}
          className={`tab${currentSpread === section.spread ? " is-active" : ""}`}
          style={{ "--i": index } as CSSProperties}
          aria-current={currentSpread === section.spread ? "page" : undefined}
          onClick={handleClick(section.spread)}
        >
          {section.label}
        </a>
      ))}
    </nav>
  );
});

interface MobileBarProps {
  currentSpread: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectSpread: (spread: number) => void;
}

export const MobileBar = memo(function MobileBar({
  currentSpread,
  open,
  onOpenChange,
  onSelectSpread,
}: MobileBarProps) {
  const panelRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const progress = MAX_SPREAD > 0 ? Math.min(1, Math.max(0, currentSpread / MAX_SPREAD)) : 0;

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    const main = document.querySelector("main");
    document.body.style.overflow = "hidden";
    main?.setAttribute("inert", "");
    panelRef.current?.querySelector<HTMLAnchorElement>("a")?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onOpenChange(false);
        buttonRef.current?.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      main?.removeAttribute("inert");
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onOpenChange]);

  const handleSelect = (spread: number) => (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    onOpenChange(false);
    onSelectSpread(spread);
  };

  return (
    <>
      <div
        className="reading-ribbon"
        style={{ transform: `scaleX(${progress})` }}
        aria-hidden="true"
      />

      <header className="mobile-bar">
        <a
          className="mobile-brand"
          href="#profile"
          onClick={(event) => {
            event.preventDefault();
            onOpenChange(false);
            onSelectSpread(1);
          }}
        >
          <span className="mobile-brand-mark" aria-hidden="true">
            W
          </span>
          <span>
            <span className="mobile-brand-long">Service Record · </span>
            W. Boonrueng
          </span>
        </a>
        <button
          ref={buttonRef}
          type="button"
          className="menu-btn"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => onOpenChange(!open)}
        >
          {open ? <FiX size={17} aria-hidden="true" /> : <FiMenu size={17} aria-hidden="true" />}
          {open ? "ปิด" : "สารบัญ"}
        </button>
      </header>

      {open ? (
        <>
          <div
            className="mobile-backdrop"
            aria-hidden="true"
            onClick={() => {
              onOpenChange(false);
              buttonRef.current?.focus();
            }}
          />
          <nav className="mobile-menu" id="mobile-menu" ref={panelRef} aria-label="สารบัญบันทึก">
            <p className="mobile-menu-label">Index / สารบัญ</p>
            {MOBILE_MENU_ITEMS.map((section) => {
              const isCurrent = currentSpread === section.spread;
              return (
                <a
                  key={section.id}
                  href={section.hash}
                  aria-current={isCurrent ? "page" : undefined}
                  onClick={handleSelect(section.spread)}
                >
                  <span className="mobile-menu-item-title">
                    <span className="mobile-menu-code">{section.code}</span>
                    <span>{section.label}</span>
                  </span>
                  <span className="mobile-menu-end">
                    {isCurrent ? <span className="mobile-menu-badge">หน้านี้</span> : null}
                    <FiArrowUpRight size={15} aria-hidden="true" />
                  </span>
                </a>
              );
            })}
          </nav>
        </>
      ) : null}
    </>
  );
});

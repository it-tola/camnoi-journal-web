"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MoreVertical, type LucideIcon } from "lucide-react";

export interface RowActionItem {
  label: string;
  icon?: LucideIcon;
  onClick: () => void;
  variant?: "default" | "danger";
  disabled?: boolean;
}

interface RowActionsMenuProps {
  actions: RowActionItem[];
}

interface MenuCoords {
  top: number;
  right: number;
}

export function RowActionsMenu({ actions }: RowActionsMenuProps) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<MenuCoords | null>(null);

  function computePosition() {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const estimatedHeight = actions.length * 42 + 12;
    const fitsBelow = rect.bottom + 4 + estimatedHeight <= window.innerHeight;
    setCoords({
      top: fitsBelow ? rect.bottom + 4 : Math.max(8, rect.top - estimatedHeight - 4),
      right: Math.max(8, window.innerWidth - rect.right),
    });
  }

  function openMenu() {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    computePosition();
    setOpen(true);
  }

  function scheduleClose() {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      setOpen(false);
    }, 120);
  }

  useEffect(() => {
    if (!open) return;
    const handleScrollOrResize = () => setOpen(false);
    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);
    return () => {
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, [open]);

  return (
    <div
      className="relative inline-block text-left"
      onMouseEnter={openMenu}
      onMouseLeave={scheduleClose}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-label="Row actions"
        aria-expanded={open}
        onClick={() => (open ? setOpen(false) : openMenu())}
        className="inline-flex size-9 items-center justify-center rounded-md border border-transparent text-muted transition-colors hover:border-line hover:bg-surface hover:text-ink"
      >
        <MoreVertical className="size-4" aria-hidden />
      </button>

      {open &&
        coords &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="menu"
            onMouseEnter={openMenu}
            onMouseLeave={scheduleClose}
            style={{ top: `${coords.top}px`, right: `${coords.right}px` }}
            className="fixed z-50 w-56 rounded-md border border-line bg-white py-1 shadow-sm"
          >
            {actions.map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.label}
                  type="button"
                  role="menuitem"
                  disabled={action.disabled}
                  onClick={() => {
                    setOpen(false);
                    action.onClick();
                  }}
                  className={`flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-base transition-colors disabled:opacity-50 ${
                    action.variant === "danger"
                      ? "text-red-600 hover:bg-red-50"
                      : "text-ink hover:bg-surface"
                  }`}
                >
                  {Icon && <Icon className="size-4 shrink-0" aria-hidden />}
                  <span>{action.label}</span>
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </div>
  );
}

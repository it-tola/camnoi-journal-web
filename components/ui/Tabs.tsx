"use client";

import { useState, type ReactNode } from "react";

export interface TabItem {
  id: string;
  label: string;
  content: ReactNode;
}

export function Tabs({ items }: { items: TabItem[] }) {
  const [activeTabId, setActiveTabId] = useState(items[0].id);
  const activeItem = items.find(({ id }) => id === activeTabId) ?? items[0];

  return (
    <div>
      <div role="tablist" className="mb-8 flex flex-wrap gap-2">
        {items.map(({ id, label }) => {
          const isActive = id === activeItem.id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              id={`tab-${id}`}
              aria-selected={isActive}
              aria-controls={`panel-${id}`}
              onClick={() => setActiveTabId(id)}
              className={`rounded-md px-4 py-2.5 font-medium transition-colors ${isActive ? "bg-navy text-white" : "border border-line bg-white text-muted hover:text-ink"}`}
            >
              {label}
            </button>
          );
        })}
      </div>
      <div role="tabpanel" id={`panel-${activeItem.id}`} aria-labelledby={`tab-${activeItem.id}`}>
        {activeItem.content}
      </div>
    </div>
  );
}

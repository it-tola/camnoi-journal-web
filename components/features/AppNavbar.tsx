import { User } from '@/services/types';
import { getInitials } from '@/utils';
import React from 'react';

interface AppNavbarProps {
  user: User;
}

const AppNavbar = ({ user }: AppNavbarProps) => {
  return (
    <header className="flex h-16 items-center justify-between border-b border-line bg-white px-6">
      <div className="flex items-center gap-4">
        <span className="text-base font-medium text-muted">Editorial &amp; Operations Console</span>
      </div>

      <div className="flex items-center gap-3">
        <div
          className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink text-sm font-semibold tracking-wide text-white ring-2 ring-white outline-1 outline-line select-none"
          aria-label={`${user.name}, ${user.role}`}
          title={`${user.name} · ${user.role}`}
        >
          {getInitials(user.name)}
          <span
            className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500"
            aria-hidden="true"
          />
        </div>
        <div className="hidden text-left leading-1 sm:block">
          <p className="text-base font-semibold text-ink">{user.name}</p>
          <p className="text-sm capitalize text-muted">{user.role}</p>
        </div>
      </div>
    </header>
  );
};

export default AppNavbar;

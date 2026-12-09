import { getInitials } from '@/utils';
import React from 'react';

const Avatar = ({ username }: { username: string }) => {
  return (
    <div
      className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink text-sm font-semibold tracking-wide text-white ring-2 ring-white outline-1 outline-line select-none"
      //   aria-label={`${user.name}, ${user.role}`}
      //   title={`${user.name} · ${user.role}`}
    >
      {getInitials(username)}
      <span
        className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500"
        aria-hidden="true"
      />
    </div>
  );
};

export default Avatar;

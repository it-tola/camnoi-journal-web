import { User } from '@/services/types';
import Avatar from '../ui/Avatar';

interface AppNavbarProps {
  user: User;
}

const AppNavbar = ({ user }: AppNavbarProps) => {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-line bg-white px-6">
      <div className="flex items-center gap-4">
        <span className="text-base font-medium text-muted">Your Workspace</span>
      </div>

      <div className="flex items-center gap-3">
        <Avatar username={user.name} />
        <div className="hidden sm:block">
          <p className="text-base font-semibold text-ink leading-tight!">{user.name}</p>
          <p className="text-sm capitalize text-muted leading-tight!">{user.role}</p>
        </div>
      </div>
    </header>
  );
};

export default AppNavbar;

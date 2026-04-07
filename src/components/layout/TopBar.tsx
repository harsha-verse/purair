import { useLocation, Link, useNavigate } from 'react-router-dom';
import { Bell, Settings, User } from 'lucide-react';

const titles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/input': 'Input Center',
  '/lab': 'Lab',
  '/forecast': 'Forecast Engine',
  '/eggs': 'Egg Lifecycle',
  '/storage': 'Storage',
  '/market': 'Market',
  '/profit': 'Profit Intelligence',
  '/insights': 'Smart Insights',
  '/reports': 'Reports',
  '/recipes': 'Feed Recipes',
  '/history': 'Operational History',
  '/profile': 'Farm Profile',
  '/notifications': 'Notifications',
};

const navLinks = [
  { name: 'Home', path: '/dashboard' },
  { name: 'Recipes', path: '/recipes' },
  { name: 'History', path: '/history' },
  { name: 'Profile', path: '/profile' }
];

export default function TopBar() {
  const loc = useLocation();
  const navigate = useNavigate();
  const current = titles[loc.pathname] || 'PURAIR';

  return (
    <header className="h-14 border-b border-border bg-card flex items-center justify-between px-6 sticky top-0 z-20">
      <h1 className="text-base font-semibold text-foreground font-display italic">{current === 'PURAIR' ? 'Poultry Intelligence' : current}</h1>
      <nav className="hidden md:flex items-center gap-6">
        {navLinks.map((l) => (
          <Link key={l.name} to={l.path} className={`text-sm cursor-pointer transition-colors ${loc.pathname === l.path ? 'text-primary font-bold' : 'text-muted-foreground hover:text-foreground'}`}>
            {l.name}
          </Link>
        ))}
      </nav>
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/notifications')} className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-muted transition-colors relative">
          <Bell size={18} className="text-muted-foreground" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full" />
        </button>
        <button onClick={() => navigate('/profile')} className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-muted transition-colors">
          <Settings size={18} className="text-muted-foreground" />
        </button>
        <div onClick={() => navigate('/profile')} className="w-8 h-8 cursor-pointer rounded-full bg-muted flex items-center justify-center hover:opacity-80">
          <User size={16} className="text-muted-foreground" />
        </div>
      </div>
    </header>
  );
}

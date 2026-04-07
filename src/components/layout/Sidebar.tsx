import { useLocation, useNavigate } from 'react-router-dom';
import { useFarmStore } from '@/store/farmStore';
import {
  LayoutDashboard, FlaskConical, Egg, BarChart3, 
  TrendingUp, Package, DollarSign, Brain, 
  FileText, HelpCircle, LogOut, Plus
} from 'lucide-react';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/input', label: 'Input Center', icon: Plus },
  { path: '/lab', label: 'Lab', icon: FlaskConical },
  { path: '/forecast', label: 'Forecast', icon: TrendingUp },
  { path: '/eggs', label: 'Egg Lifecycle', icon: Egg },
  { path: '/storage', label: 'Storage', icon: Package },
  { path: '/market', label: 'Market', icon: BarChart3 },
  { path: '/profit', label: 'Profit', icon: DollarSign },
  { path: '/insights', label: 'Insights', icon: Brain },
  { path: '/reports', label: 'Reports', icon: FileText },
];

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const farm = useFarmStore((s) => s.farm);

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-[220px] bg-card border-r border-border flex flex-col z-30">
      <div className="p-5 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <span className="text-lg">🐔</span>
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground truncate">{farm?.farmName || 'PURAIR'}</p>
            <p className="text-xs text-muted-foreground uppercase tracking-wider">Operator</p>
          </div>
        </div>
      </div>

      <div className="px-3 py-3">
        <button onClick={() => navigate('/input')} className="cta-button w-full flex items-center justify-center gap-2 text-xs">
          <Plus size={14} />
          New Entry
        </button>
      </div>

      <nav className="flex-1 px-2 py-1 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const active = location.pathname === item.path;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`nav-item w-full ${active ? 'nav-item-active' : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'}`}
            >
              <item.icon size={18} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-border space-y-1">
        <button className="nav-item w-full text-muted-foreground hover:text-foreground">
          <HelpCircle size={18} /> Support
        </button>
        <button className="nav-item w-full text-muted-foreground hover:text-foreground">
          <LogOut size={18} /> Sign Out
        </button>
      </div>
    </aside>
  );
}

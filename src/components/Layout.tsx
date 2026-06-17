import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Scan,
  CircleDot,
  Wrench,
  Layers,
  Flame,
  CheckCircle2,
  Menu,
  X,
  Settings,
  Bell,
  User,
} from 'lucide-react';
import { cn } from '../lib/utils';

const navItems = [
  { path: '/', label: '工作台', icon: LayoutDashboard },
  { path: '/purchase', label: '旧胎收购', icon: Package },
  { path: '/inspection', label: '检测分级', icon: Scan },
  { path: '/grinding', label: '打磨清理', icon: CircleDot },
  { path: '/repair', label: '缺陷修补', icon: Wrench },
  { path: '/tread', label: '贴胎面', icon: Layers },
  { path: '/vulcanization', label: '硫化定型', icon: Flame },
  { path: '/final-inspection', label: '成品检验', icon: CheckCircle2 },
];

export function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const currentNav = navItems.find(
    (item) => item.path === location.pathname || (item.path !== '/' && location.pathname.startsWith(item.path))
  );

  return (
    <div className="min-h-screen bg-industrial-800 text-industrial-100 flex">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden lg:flex flex-col bg-industrial-900 border-r border-industrial-700 transition-all duration-300',
          sidebarOpen ? 'w-60' : 'w-16'
        )}
      >
        {/* Logo */}
        <div className="h-16 flex items-center px-4 border-b border-industrial-700">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 bg-accent-orange rounded flex items-center justify-center flex-shrink-0">
              <Flame size={20} className="text-white" />
            </div>
            {sidebarOpen && (
              <div className="whitespace-nowrap">
              <h1 className="font-display font-bold text-lg text-white">轮胎翻新管理系统</h1>
              <p className="text-xs text-industrial-400">Tire Retreading System</p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 overflow-y-auto">
          <ul className="space-y-1 px-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.path === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(item.path);

              return (
                <li key={item.path}>
                  <NavLink
                    to={item.path}
                    className={cn(
                      'flex items-center gap-3 px-3 py-2.5 rounded transition-all duration-200 group',
                      isActive
                        ? 'bg-accent-orange/20 text-accent-orange border-l-2 border-accent-orange'
                        : 'text-industrial-300 hover:bg-industrial-700 hover:text-white border-l-2 border-transparent'
                    )}
                  >
                    <Icon size={20} className="flex-shrink-0" />
                    {sidebarOpen && (
                      <span className="text-sm font-medium whitespace-nowrap">
                      {item.label}
                      </span>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Bottom Actions */}
        <div className="p-2 border-t border-industrial-700">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded text-industrial-400 hover:bg-industrial-700 hover:text-white transition-colors"
          >
            {sidebarOpen ? <Menu size={18} /> : <Menu size={18} />}
            {sidebarOpen && <span className="text-xs">收起菜单</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-16 bg-industrial-700 border-b border-industrial-600 flex items-center justify-between px-4 lg:px-6">
          <div className="flex items-center gap-4">
            <button
              className="lg:hidden p-2 rounded hover:bg-industrial-600"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu size={20} />
            </button>
            <div>
              <h2 className="text-lg font-semibold text-white">
                {currentNav?.label || '工作台'}
              </h2>
              <p className="text-xs text-industrial-400">
                {new Date().toLocaleDateString('zh-CN', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  weekday: 'long',
                })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button className="relative p-2 rounded hover:bg-industrial-600 transition-colors">
              <Bell size={20} className="text-industrial-300" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-accent-red rounded-full" />
            </button>
            <button className="relative p-2 rounded hover:bg-industrial-600 transition-colors">
              <Settings size={20} className="text-industrial-300" />
            </button>
            <div className="flex items-center gap-2 pl-3 border-l border-industrial-600">
              <div className="w-8 h-8 rounded bg-accent-blue/20 flex items-center justify-center">
                <User size={16} className="text-accent-blue" />
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-medium text-white">管理员</p>
                <p className="text-xs text-industrial-400">Admin</p>
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <Outlet />
        </main>
      </div>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="absolute left-0 top-0 bottom-0 w-64 bg-industrial-900 flex flex-col">
            <div className="h-16 flex items-center justify-between px-4 border-b border-industrial-700">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-accent-orange rounded flex items-center justify-center">
                  <Flame size={20} className="text-white" />
                </div>
                <div>
                  <h1 className="font-display font-bold text-white">翻新管理</h1>
                </div>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded hover:bg-industrial-700"
              >
                <X size={20} />
              </button>
            </div>

            <nav className="flex-1 py-4 overflow-y-auto">
              <ul className="space-y-1 px-2">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    item.path === '/'
                      ? location.pathname === '/'
                      : location.pathname.startsWith(item.path);

                  return (
                    <li key={item.path}>
                      <NavLink
                      to={item.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        'flex items-center gap-3 px-3 py-3 rounded',
                        isActive
                          ? 'bg-accent-orange/20 text-accent-orange border-l-2 border-accent-orange'
                          : 'text-industrial-300 hover:bg-industrial-700 hover:text-white border-l-2 border-transparent'
                      )}
                    >
                      <Icon size={20} />
                      <span className="text-sm font-medium">{item.label}</span>
                    </NavLink>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </aside>
        </div>
      )}
    </div>
  );
}

import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { BookMarked, Compass, History, Search, Users } from 'lucide-react';
import { SearchModal } from './SearchModal';

interface LayoutProps {
  children: ReactNode;
}

const NAV_ITEMS = [
  { to: '/', label: '史志总览', shortLabel: '总览', icon: Compass, exact: true },
  { to: '/timeline', label: '历史时间线', shortLabel: '时间线', icon: History, exact: false },
  { to: '/figures', label: '历史人物志', shortLabel: '人物志', icon: Users, exact: false },
];

export function Layout({ children }: LayoutProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const isNavActive = (to: string, exact: boolean) => {
    if (exact) return location.pathname === to;
    if (to === '/timeline') {
      return location.pathname.startsWith('/timeline') || location.pathname.startsWith('/events');
    }
    return location.pathname.startsWith(to);
  };

  return (
    <div className="paper-texture flex min-h-screen flex-col">
      {/* 顶部历史金红装饰细线 */}
      <div className="h-1 w-full bg-gradient-to-r from-[#6B1410] via-[#8C1D18] to-[#B08D57]" />

      {/* 顶部导航栏 */}
      <header className="sticky top-0 z-40 border-b border-[#E5DAC9] bg-[#FAF7F2]/92 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" className="group flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-[#8C1D18] font-serif-title text-lg font-bold text-[#FAF7F2] ring-1 ring-[#D8BF93]/70 ring-offset-1 ring-offset-[#FAF7F2] transition group-hover:bg-[#6B1410]">
              史
            </span>
            <div className="leading-tight">
              <div className="font-serif-title text-base font-bold tracking-wider text-[#1F1B18] sm:text-lg">
                百年征程
              </div>
              <div className="text-[11px] tracking-widest text-[#7A7067]">
                中国共产党历史学习志
              </div>
            </div>
          </Link>

          {/* PC 端主导航 */}
          <nav className="hidden items-center gap-1 md:flex" aria-label="主导航">
            {NAV_ITEMS.map(({ to, label, icon: Icon, exact }) => {
              const active = isNavActive(to, exact);
              return (
                <NavLink
                  key={to}
                  to={to}
                  className={`relative flex items-center gap-2 rounded-sm px-4 py-2 text-sm font-medium transition ${
                    active
                      ? 'bg-[#8C1D18]/8 text-[#8C1D18]'
                      : 'text-[#453E38] hover:bg-[#F3ECE1] hover:text-[#1F1B18]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                  {active && (
                    <span className="absolute right-3 bottom-0 left-3 h-0.5 rounded-full bg-[#8C1D18]" />
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* 搜索触发按钮 */}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex items-center gap-2 rounded-sm border border-[#E5DAC9] bg-[#FFFDF9] px-3 py-1.5 text-sm text-[#7A7067] transition hover:border-[#8C1D18]/50 hover:text-[#1F1B18]"
            aria-label="打开全局搜索"
          >
            <Search className="h-4 w-4 text-[#8C1D18]" />
            <span className="hidden sm:inline">检索事件与人物...</span>
            <span className="sm:hidden text-xs">搜索</span>
            <kbd className="hidden rounded border border-[#E5DAC9] bg-[#FAF7F2] px-1.5 py-0.5 font-mono text-[11px] text-[#7A7067] lg:inline-block">
              ⌘K
            </kbd>
          </button>
        </div>
      </header>

      {/* 主体内容区（移动端底部预留导航空间） */}
      <main className="flex-1 pb-20 md:pb-0">{children}</main>

      {/* 页脚 */}
      <footer className="hidden border-t border-[#E5DAC9] bg-[#F3ECE1]/70 md:block">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 text-xs text-[#7A7067] sm:flex-row">
          <div className="flex items-center gap-2.5">
            <BookMarked className="h-4 w-4 text-[#8C1D18]" />
            <span className="font-serif-title text-sm font-semibold text-[#453E38]">
              百年征程 · 中国共产党历史学习志
            </span>
          </div>
          <p className="text-center sm:text-right">
            史料整理参考《中国共产党简史》及公开党史文献 · 历史配图来自公开历史资料与 Wikimedia Commons
          </p>
        </div>
      </footer>

      {/* 移动端底部固定导航栏 */}
      <nav
        aria-label="移动端底部导航"
        className="pb-safe fixed right-0 bottom-0 left-0 z-40 border-t border-[#E5DAC9] bg-[#FAF7F2]/96 backdrop-blur-md md:hidden"
      >
        <div className="grid grid-cols-3">
          {NAV_ITEMS.map(({ to, shortLabel, icon: Icon, exact }) => {
            const active = isNavActive(to, exact);
            return (
              <Link
                key={to}
                to={to}
                className={`flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium transition ${
                  active ? 'text-[#8C1D18]' : 'text-[#7A7067]'
                }`}
              >
                <span
                  className={`flex h-7 w-12 items-center justify-center rounded-full transition ${
                    active ? 'bg-[#8C1D18]/12' : ''
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span>{shortLabel}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}

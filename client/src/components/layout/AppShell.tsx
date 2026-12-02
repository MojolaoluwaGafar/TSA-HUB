import { Outlet } from 'react-router';
import { BottomTabBar } from './BottomTabBar';

/** Mobile-first frame: page content in a centred column, bottom tab bar always visible. */
export function AppShell() {
  return (
    <div className="min-h-dvh">
      <main className="mx-auto max-w-xl px-4 pt-6 pb-28">
        <Outlet />
      </main>
      <BottomTabBar />
    </div>
  );
}

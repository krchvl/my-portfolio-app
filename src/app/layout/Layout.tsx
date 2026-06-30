import { Outlet } from 'react-router-dom';
import Sidebar from '@/widgets/sidebar';

export default function Layout() {
  return (
    <div className="bg-background text-foreground flex h-screen w-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto px-10 pb-10">
        <Outlet />
      </main>
    </div>
  );
}

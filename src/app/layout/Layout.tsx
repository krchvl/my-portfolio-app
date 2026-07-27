import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '@/widgets/sidebar';
import MobileSidebar from '@/widgets/mobile-sidebar';
import { ToastContainer } from '@/entities/notification';
import { Spinner } from '@/shared/ui/feedback';

export default function Layout() {
  return (
    <div className="bg-background text-foreground relative flex min-h-screen w-full">
      <aside className="sticky top-0 z-40 hidden h-screen md:flex">
        <Sidebar />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col pb-16 md:pb-0">
        <main className="w-full flex-1">
          <Suspense
            fallback={
              <div className="flex min-h-[60vh] w-full items-center justify-center">
                <Spinner size="lg" />
              </div>
            }
          >
            <Outlet />
          </Suspense>
        </main>
      </div>

      <div className="fixed right-0 bottom-0 left-0 z-50 md:hidden">
        <MobileSidebar />
      </div>
      <ToastContainer />
    </div>
  );
}

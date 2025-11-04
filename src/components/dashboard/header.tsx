import { SidebarTrigger } from '@/components/ui/sidebar';
import { Logo } from '@/components/logo';

export function Header() {
  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b bg-card px-4">
      <div className="flex items-center gap-3">
        <SidebarTrigger className="md:hidden" />
        <Logo className="h-7 w-7" />
        <h1 className="text-lg font-semibold tracking-tight">UrbanFlow</h1>
      </div>
      <div className="flex items-center gap-2">
        {/* User profile or settings can be added here */}
      </div>
    </header>
  );
}

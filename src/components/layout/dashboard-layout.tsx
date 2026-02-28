'use client';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useEffect } from 'react';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { FileText, User, MapPin, Heart, Settings, LifeBuoy, Package } from 'lucide-react';
import { useLanguage } from '@/hooks/use-language';
import Logo from '../logo';
import { useUser } from '@/firebase';

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { t } = useLanguage();
  const { user, loading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.push('/login');
    } else if (user.role === 'admin') {
      router.push('/admin');
    }
  }, [user, loading, router]);


  if (loading || !user || user.role === 'admin') {
    return (
      <div className="w-full h-screen flex items-center justify-center">
        <p>Loading dashboard...</p>
      </div>
    );
  }

  const menuItems = [
    { href: '/dashboard', label: t('dashboard.nav.summary'), icon: Package },
    { href: '/dashboard/orders', label: t('dashboard.nav.orderHistory'), icon: FileText },
    { href: '/dashboard/wishlist', label: t('dashboard.nav.wishlist'), icon: Heart },
    { href: '/dashboard/account', label: t('dashboard.nav.account'), icon: User },
    { href: '/dashboard/addresses', label: t('dashboard.nav.addresses'), icon: MapPin },
    { href: '/dashboard/preferences', label: t('dashboard.nav.preferences'), icon: Settings },
    { href: '/dashboard/support', label: t('dashboard.nav.support'), icon: LifeBuoy },
  ];

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <Logo />
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {menuItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === item.href}
                  tooltip={item.label}
                >
                  <Link href={item.href}>
                    <item.icon />
                    <span>{item.label}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-14 items-center gap-4 border-b bg-background/95 px-6 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <SidebarTrigger className="md:hidden" />
          <h1 className="text-xl font-semibold font-headline">{t('dashboard.title')}</h1>
        </header>
        <div className="p-6">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}

"use client";

import Link from 'next/link';
import { Menu, ShoppingCart, User, LogIn, LogOut, LayoutDashboard, ShieldCheck } from 'lucide-react';
import { useLanguage } from '@/hooks/use-language';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
  SheetTrigger,
} from '@/components/ui/sheet';
import LanguageSwitcher from '@/components/language-switcher';
import Logo from '../logo';
import { Avatar, AvatarImage, AvatarFallback } from '../ui/avatar';
import { Separator } from '../ui/separator';
import { useUser, useFirestore } from '@/firebase';
import { signOut, getAuth } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { useCart } from '@/hooks/use-cart';
import { Badge } from '../ui/badge';
import { useEffect, useState } from 'react';
import type { Category } from '@/lib/types';
import { collection, onSnapshot } from 'firebase/firestore';

export default function Header() {
  const { locale, t } = useLanguage();
  const { user } = useUser();
  const { cartCount } = useCart();
  const [categories, setCategories] = useState<Category[]>([]);
  const firestore = useFirestore();
  const router = useRouter();

  useEffect(() => {
    if (!firestore) return;

    const categoriesRef = collection(firestore, 'categories');
    const unsubscribe = onSnapshot(categoriesRef, (snapshot) => {
      const fetchedCategories: Category[] = [];
      snapshot.forEach((doc) => {
        fetchedCategories.push({ id: doc.id, ...doc.data() } as Category);
      });
      setCategories(fetchedCategories);
    });

    return () => unsubscribe();
  }, [firestore]);

  const handleLogout = async () => {
    const auth = getAuth();
    await signOut(auth);
    router.push('/');
  };

  const navLinks = categories.map((cat) => ({
    href: `/category/${cat.id}`,
    label: cat.name[locale],
  }));

  const getInitials = (name: string | null) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('');
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center px-4 sm:px-6 lg:px-8">
        {/* Left part: mobile menu and logo */}
        <div className="flex items-center md:hidden">
          <Sheet>
            <SheetTrigger asChild>
               <Button variant="ghost" size="icon" className="relative">
                <Menu className="h-6 w-6" />
                {cartCount > 0 && (
                    <Badge variant="destructive" className="absolute -top-1 -right-1 h-5 w-5 justify-center rounded-full p-0">
                        {cartCount}
                    </Badge>
                )}
                <span className="sr-only">{t('nav.toggleMenu')}</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="flex w-[300px] flex-col pr-0">
               <SheetHeader className="p-4 text-left">
                <SheetTitle>
                  {user ? `${t('nav.welcome')}, ${user.displayName || 'User'}` : t('nav.menu')}
                </SheetTitle>
              </SheetHeader>
              <div className="flex-grow space-y-4 overflow-y-auto">
                 <div className="flex flex-col space-y-2 px-4">
                    {navLinks.map((link) => (
                    <Link
                        key={link.href}
                        href={link.href}
                        className="py-2 rounded-md text-foreground transition-colors hover:text-primary"
                    >
                        {link.label}
                    </Link>
                    ))}
                </div>
                <Separator />
                 <div className="flex flex-col space-y-2 px-4">
                  <Button variant="ghost" className="justify-start gap-2" asChild>
                    <Link href="/cart">
                      <ShoppingCart className="h-5 w-5" />
                      <span>Shopping Cart</span>
                    </Link>
                  </Button>
                  <div className="flex items-center justify-between py-2">
                    <span className="text-sm font-medium">Language</span>
                    <LanguageSwitcher />
                  </div>
                </div>
                <Separator />
                <div className="px-4">
                    {user ? (
                    <div className="flex flex-col space-y-2">
                        {user.role !== 'admin' && (
                        <Button variant="ghost" className="w-full justify-start gap-2" asChild>
                            <Link href="/dashboard">
                            <LayoutDashboard className="h-5 w-5" />
                            <span>{t('nav.dashboard')}</span>
                            </Link>
                        </Button>
                        )}
                        {user.role === 'admin' && (
                        <Button variant="ghost" className="w-full justify-start gap-2" asChild>
                            <Link href="/admin">
                            <ShieldCheck className="h-5 w-5" />
                            <span>{t('nav.admin')}</span>
                            </Link>
                        </Button>
                        )}
                        <Button variant="ghost" onClick={handleLogout} className="justify-start gap-2">
                        <LogOut className="h-5 w-5" />
                        <span>{t('nav.logout')}</span>
                        </Button>
                    </div>
                    ) : (
                    <div className="flex flex-col space-y-2">
                        <Button variant="ghost" className="w-full justify-start gap-2" asChild>
                        <Link href="/login">
                            <LogIn className="h-5 w-5" />
                            <span>{t('nav.login')}</span>
                        </Link>
                        </Button>
                        <Button variant="default" className="w-full justify-start gap-2" asChild>
                        <Link href="/register">
                            <User className="h-5 w-5" />
                            <span>{t('nav.register')}</span>
                        </Link>
                        </Button>
                    </div>
                    )}
                </div>

              </div>

               {user && (
                <SheetFooter className="border-t p-4">
                   <div className="flex items-center gap-3">
                     <Avatar className="h-10 w-10">
                       <AvatarImage src={user.photoURL || ''} alt={user.displayName || 'User'} />
                       <AvatarFallback>{getInitials(user.displayName)}</AvatarFallback>
                     </Avatar>
                     <div className="flex flex-col text-left">
                       <span className="text-sm font-semibold">{user.displayName}</span>
                       <span className="text-xs text-muted-foreground">{user.email}</span>
                     </div>
                   </div>
                </SheetFooter>
              )}
            </SheetContent>
          </Sheet>
        </div>
        
        <div className="flex-1 flex justify-center md:flex-none">
          <Link href="/">
            <Logo />
          </Link>
        </div>

        {/* Center nav for desktop */}
        <nav className="hidden md:flex flex-1 items-center justify-center space-x-6 text-sm font-medium">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="transition-colors hover:text-primary"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right actions */}
        <div className="hidden md:flex items-center space-x-1 ml-auto">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="relative">
                <User className="h-6 w-6" />
                {cartCount > 0 && (
                    <Badge variant="destructive" className="absolute -top-1 -right-1 h-5 w-5 justify-center rounded-full p-0">
                        {cartCount}
                    </Badge>
                )}
                <span className="sr-only">Open user menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] flex flex-col">
              <SheetHeader>
                <SheetTitle>
                  {user ? `${t('nav.welcome')}, ${user.displayName || 'User'}` : t('nav.menu')}
                </SheetTitle>
              </SheetHeader>
              <div className="flex-grow py-4">
                <div className="flex flex-col space-y-2">
                  <Button variant="ghost" className="justify-start gap-2" asChild>
                    <Link href="/cart">
                      <ShoppingCart className="h-5 w-5" />
                      <span>Shopping Cart</span>
                    </Link>
                  </Button>
                  <div className="flex items-center justify-between px-3 py-2">
                    <span className="text-sm font-medium">Language</span>
                    <LanguageSwitcher />
                  </div>
                </div>
                <Separator className="my-4" />
                {user ? (
                  <div className="flex flex-col space-y-2">
                    {user.role !== 'admin' && (
                      <Button variant="ghost" className="w-full justify-start gap-2" asChild>
                        <Link href="/dashboard">
                          <LayoutDashboard className="h-5 w-5" />
                          <span>{t('nav.dashboard')}</span>
                        </Link>
                      </Button>
                    )}
                    {user.role === 'admin' && (
                      <Button variant="ghost" className="w-full justify-start gap-2" asChild>
                        <Link href="/admin">
                          <ShieldCheck className="h-5 w-5" />
                          <span>{t('nav.admin')}</span>
                        </Link>
                      </Button>
                    )}
                    <Button variant="ghost" onClick={handleLogout} className="justify-start gap-2">
                      <LogOut className="h-5 w-5" />
                      <span>{t('nav.logout')}</span>
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-col space-y-2">
                    <Button variant="ghost" className="w-full justify-start gap-2" asChild>
                      <Link href="/login">
                        <LogIn className="h-5 w-5" />
                        <span>{t('nav.login')}</span>
                      </Link>
                    </Button>
                    <Button variant="default" className="w-full justify-start gap-2" asChild>
                       <Link href="/register">
                        <User className="h-5 w-5" />
                        <span>{t('nav.register')}</span>
                      </Link>
                    </Button>
                  </div>
                )}
              </div>
              {user && (
                <SheetFooter>
                   <div className="flex items-center gap-3">
                     <Avatar className="h-10 w-10">
                       <AvatarImage src={user.photoURL || ''} alt={user.displayName || 'User'} />
                       <AvatarFallback>{getInitials(user.displayName)}</AvatarFallback>
                     </Avatar>
                     <div className="flex flex-col text-left">
                       <span className="text-sm font-semibold">{user.displayName}</span>
                       <span className="text-xs text-muted-foreground">{user.email}</span>
                     </div>
                   </div>
                </SheetFooter>
              )}
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

'use client';

import Link from 'next/link';
import { Menu, ShoppingCart, User, LogIn, LogOut, LayoutDashboard, ShieldCheck } from 'lucide-react';
import { useLanguage } from '@/hooks/use-language';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from '@/components/ui/sheet';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import LanguageSwitcher from '../language-switcher';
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
      <div className="flex h-16 w-full items-center justify-between px-4 sm:px-8 lg:px-12">
        
        <div className="flex flex-1 items-center justify-start">
          <Link href="/">
            <Logo />
          </Link>
        </div>

        <nav className="hidden md:flex items-center justify-center space-x-6 text-sm font-medium">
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
        
        <div className="flex flex-1 items-center justify-end space-x-2">
           {/* --- Desktop Actions --- */}
           <div className="hidden md:flex items-center space-x-2">
              <LanguageSwitcher />
              <Button asChild variant="ghost" size="icon" className="relative">
                <Link href="/cart">
                  <ShoppingCart className="h-6 w-6" />
                  {cartCount > 0 && (
                      <Badge variant="destructive" className="absolute -top-1 -right-1 h-5 w-5 text-xs justify-center rounded-full p-0">
                          {cartCount}
                      </Badge>
                  )}
                  <span className="sr-only">Shopping Cart</span>
                </Link>
              </Button>
              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                      <Avatar className="h-9 w-9">
                        <AvatarImage src={user.photoURL || ''} alt={user.displayName || 'User'} />
                        <AvatarFallback>{getInitials(user.displayName)}</AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56" align="end" forceMount>
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">{user.displayName}</p>
                        <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuGroup>
                      {user.role === 'admin' ? (
                        <DropdownMenuItem asChild>
                          <Link href="/admin">
                            <ShieldCheck className="mr-2 h-4 w-4" />
                            <span>{t('nav.admin')}</span>
                          </Link>
                        </DropdownMenuItem>
                      ) : (
                        <DropdownMenuItem asChild>
                          <Link href="/dashboard">
                            <LayoutDashboard className="mr-2 h-4 w-4" />
                            <span>{t('nav.dashboard')}</span>
                          </Link>
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout}>
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>{t('nav.logout')}</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <div className="flex items-center gap-2">
                  <Button variant="ghost" asChild>
                    <Link href="/login">{t('nav.login')}</Link>
                  </Button>
                  <Button asChild>
                    <Link href="/register">{t('nav.register')}</Link>
                  </Button>
                </div>
              )}
           </div>

           {/* --- Mobile Menu --- */}
           <div className="md:hidden">
              <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <Menu className="h-6 w-6" />
                    <span className="sr-only">{t('nav.toggleMenu')}</span>
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="flex w-[300px] flex-col p-0">
                  <SheetHeader className="p-4 text-left border-b">
                    <SheetTitle>
                        <SheetClose asChild>
                            <Link href="/">
                                <Logo />
                            </Link>
                        </SheetClose>
                    </SheetTitle>
                  </SheetHeader>
                  <div className="flex-grow space-y-4 overflow-y-auto p-4">
                    <div className="flex flex-col space-y-2">
                        {navLinks.map((link) => (
                          <SheetClose key={link.href} asChild>
                            <Link
                                href={link.href}
                                className="py-2 rounded-md text-foreground transition-colors hover:text-primary font-medium"
                            >
                                {link.label}
                            </Link>
                          </SheetClose>
                        ))}
                    </div>
                    <Separator />
                    <SheetClose asChild>
                        <Link href="/cart" className="flex items-center justify-between rounded-md py-2 text-foreground transition-colors hover:text-primary font-medium">
                            <div className="flex items-center gap-2">
                                <ShoppingCart className="h-5 w-5" />
                                <span>Shopping Cart</span>
                            </div>
                            {cartCount > 0 && <Badge variant="destructive">{cartCount}</Badge>}
                        </Link>
                    </SheetClose>
                    <Separator />
                    <div className="flex flex-col space-y-2">
                      {user ? (
                        <>
                          <SheetClose asChild>
                              <Link href={user.role === 'admin' ? '/admin' : '/dashboard'} className="flex items-center gap-3 rounded-md py-2 text-foreground transition-colors hover:text-primary font-medium">
                                  <Avatar className="h-8 w-8">
                                      <AvatarImage src={user.photoURL || ''} alt={user.displayName || 'User'} />
                                      <AvatarFallback>{getInitials(user.displayName)}</AvatarFallback>
                                  </Avatar>
                                  <span>{user.displayName}</span>
                              </Link>
                          </SheetClose>
                          <SheetClose asChild>
                              <Button variant="ghost" onClick={handleLogout} className="justify-start gap-2">
                                  <LogOut className="h-5 w-5" />
                                  <span>{t('nav.logout')}</span>
                              </Button>
                          </SheetClose>
                        </>
                      ) : (
                        <>
                          <SheetClose asChild>
                            <Button variant="ghost" className="w-full justify-start gap-2" asChild>
                              <Link href="/login">
                                <LogIn className="h-5 w-5" />
                                <span>{t('nav.login')}</span>
                              </Link>
                            </Button>
                          </SheetClose>
                          <SheetClose asChild>
                            <Button variant="default" className="w-full justify-start gap-2" asChild>
                            <Link href="/register">
                                <User className="h-5 w-5" />
                                <span>{t('nav.register')}</span>
                            </Link>
                            </Button>
                          </SheetClose>
                        </>
                      )}
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-muted-foreground">{t('dashboard.preferences.language')}</span>
                      <LanguageSwitcher />
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
           </div>
        </div>
      </div>
    </header>
  );
}

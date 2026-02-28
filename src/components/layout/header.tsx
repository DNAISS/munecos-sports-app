"use client";

import Link from 'next/link';
import { Menu, ShoppingCart } from 'lucide-react';

import { getCategories } from '@/lib/mock-data';
import { useLanguage } from '@/hooks/use-language';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import UserNav from '@/components/user-nav';
import LanguageSwitcher from '@/components/language-switcher';
import Logo from '../logo';

export default function Header() {
  const { locale } = useLanguage();
  const categories = getCategories();

  const navLinks = categories.map((cat) => ({
    href: `/category/${cat.id}`,
    label: cat.name[locale],
  }));

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        {/* Left part: mobile menu and logo */}
        <div className="flex items-center">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden">
                <Menu className="h-6 w-6" />
                <span className="sr-only">Toggle Menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="pr-0">
              <Link href="/" className="mb-6 flex items-center">
                <Logo />
              </Link>
              <div className="flex flex-col space-y-3">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="px-4 py-2 rounded-md text-foreground transition-colors hover:bg-accent"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </SheetContent>
          </Sheet>
          <Link href="/" className="ml-4 md:ml-0">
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
        <div className="flex items-center space-x-1 ml-auto">
          <nav className="flex items-center space-x-1">
            <Button variant="ghost" size="icon">
              <ShoppingCart className="h-5 w-5" />
              <span className="sr-only">Shopping Cart</span>
            </Button>
            <LanguageSwitcher />
            <UserNav />
          </nav>
        </div>
      </div>
    </header>
  );
}

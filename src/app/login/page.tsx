import { Suspense } from 'react';
import LoginForm from './login-form';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';
import Logo from '@/components/logo';

function LoginLoading() {
    return (
        <div className="container flex min-h-screen items-center justify-center bg-background p-4">
            <div className="w-full max-w-md space-y-6">
                <div className="flex justify-center">
                    <Logo />
                </div>
                <Skeleton className="h-[480px] w-full" />
            </div>
        </div>
    )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginLoading />}>
      <LoginForm />
    </Suspense>
  );
}

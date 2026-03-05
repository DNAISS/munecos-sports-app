import { Suspense } from 'react';
import RegisterForm from './register-form';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';
import Logo from '@/components/logo';

function RegisterLoading() {
    return (
        <div className="container flex min-h-screen items-center justify-center bg-background p-4">
            <div className="w-full max-w-md space-y-6">
                <div className="flex justify-center">
                    <Logo />
                </div>
                <Skeleton className="h-[550px] w-full" />
            </div>
        </div>
    )
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<RegisterLoading />}>
      <RegisterForm />
    </Suspense>
  );
}

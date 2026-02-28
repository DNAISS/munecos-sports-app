import Image from 'next/image';
import { cn } from "@/lib/utils";

export default function Logo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Image
        src="/321daa94-c304-4ba0-bd51-6dcc599ea3e5.png"
        alt="Muñecos Sports Logo"
        width={24}
        height={24}
      />
      <span className="font-bold text-lg font-headline">Muñecos Sports</span>
    </div>
  );
}

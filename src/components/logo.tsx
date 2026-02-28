import { cn } from "@/lib/utils";

export default function Logo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-primary"
      >
        <path d="m14.23 6.05 4.72 2.03-3.03 6.53-4.73-2.03 3.04-6.53Z" />
        <path d="M5.22 17.29 2 15.26l3.03-6.53 4.73 2.03-4.54 6.53Z" />
        <path d="m11.16 22-3.04-6.53 4.73-2.03 3.03 6.53-4.72 2.03Z" />
      </svg>
      <span className="font-bold text-lg font-headline">Muñecos Sports</span>
    </div>
  );
}

import { cn } from "@/lib/utils";
import { Football } from "lucide-react";

export default function Logo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Football className="h-6 w-6 text-primary" />
      <span className="font-bold text-lg font-headline">Muñecos Sports</span>
    </div>
  );
}

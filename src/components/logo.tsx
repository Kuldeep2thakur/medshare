import Link from 'next/link';
import { Pill } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2", className)}>
      <Pill className="h-7 w-7 text-primary" />
      <span className="font-headline text-2xl font-bold tracking-tight text-foreground">
        MedShare Hub
      </span>
    </Link>
  );
}

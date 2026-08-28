import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Sheet({ open, onOpenChange, children }: { open: boolean; onOpenChange: (open: boolean) => void; children: ReactNode }) { return open ? <div className="fixed inset-0 z-50 bg-foreground/30" onClick={() => onOpenChange(false)}>{children}</div> : null; }
export function SheetContent({ className, children }: { className?: string; children: ReactNode }) { return <div role="dialog" aria-modal="true" className={cn("absolute right-0 top-0 h-full w-full max-w-md overflow-y-auto border-l border-border bg-background p-6", className)} onClick={(event) => event.stopPropagation()}>{children}</div>; }
export function SheetHeader({ children }: { children: ReactNode }) { return <div>{children}</div>; }
export function SheetTitle({ children }: { children: ReactNode }) { return <h2 className="text-lg font-semibold">{children}</h2>; }
export function SheetFooter({ className, children }: { className?: string; children: ReactNode }) { return <div className={cn("flex justify-end gap-2", className)}>{children}</div>; }

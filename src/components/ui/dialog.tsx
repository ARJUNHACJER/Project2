import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Dialog({ open, onOpenChange, children }: { open: boolean; onOpenChange: (open: boolean) => void; children: ReactNode }) { return open ? <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/30 p-4" onClick={() => onOpenChange(false)}>{children}</div> : null; }
export function DialogContent({ className, children }: { className?: string; children: ReactNode }) { return <div role="dialog" aria-modal="true" className={cn("w-full max-w-md rounded-card border border-border bg-background p-6", className)} onClick={(event) => event.stopPropagation()}>{children}</div>; }
export function DialogHeader({ children }: { children: ReactNode }) { return <div className="mb-4">{children}</div>; }
export function DialogTitle({ children }: { children: ReactNode }) { return <h2 className="text-lg font-semibold">{children}</h2>; }
export function DialogDescription({ children }: { children: ReactNode }) { return <p className="mt-1 text-sm text-muted-foreground">{children}</p>; }

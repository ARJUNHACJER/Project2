import { createContext, useContext, type ReactNode } from "react";
import { cn } from "@/lib/utils";

const SelectContext = createContext<{ onValueChange: (value: string) => void }>({ onValueChange: () => {} });
export function Select({ value, onValueChange, children }: { value: string; onValueChange: (value: string) => void; children: ReactNode }) { return <SelectContext.Provider value={{ onValueChange }}><div data-value={value}>{children}</div></SelectContext.Provider>; }
export function SelectTrigger({ id, className, children }: { id?: string; className?: string; children: ReactNode }) { return <div id={id} className={cn("relative", className)}>{children}</div>; }
export function SelectValue({ placeholder }: { placeholder?: string }) { return <span className="text-sm text-muted-foreground">{placeholder}</span>; }
export function SelectContent({ children }: { children: ReactNode }) { return <div className="mt-1 flex flex-col rounded-sm border border-border bg-background">{children}</div>; }
export function SelectItem({ value, children }: { value: string; children: ReactNode }) { const { onValueChange } = useContext(SelectContext); return <button type="button" className="px-3 py-2 text-left text-sm hover:bg-muted" onClick={() => onValueChange(value)}>{children}</button>; }

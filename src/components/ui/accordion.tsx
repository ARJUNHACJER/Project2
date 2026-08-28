import { createContext, useContext, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

const AccordionContext = createContext<{ open: string[]; toggle: (value: string) => void }>({ open: [], toggle: () => {} });
export function Accordion({ type = "single", defaultValue = [], className, children }: { type?: "single" | "multiple"; defaultValue?: string[]; className?: string; children: ReactNode }) {
  const [open, setOpen] = useState(defaultValue);
  const toggle = (value: string) => setOpen((current) => type === "single" ? (current.includes(value) ? [] : [value]) : current.includes(value) ? current.filter((item) => item !== value) : [...current, value]);
  return <AccordionContext.Provider value={{ open, toggle }}><div className={cn(className)}>{children}</div></AccordionContext.Provider>;
}
export function AccordionItem({ value, className, children }: { value: string; className?: string; children: ReactNode }) { const accordion = useContext(AccordionContext); return <AccordionItemContext.Provider value={{ value, toggle: accordion.toggle }}><div className={cn("border-b border-border", className)} data-value={value}>{accordion.open.includes(value) ? children : children}</div></AccordionItemContext.Provider>; }
export function AccordionTrigger({ className, children }: { className?: string; children: ReactNode }) { const item = useContext(AccordionItemContext); return <button type="button" className={cn("flex w-full items-center justify-between py-4 text-left", className)} onClick={() => item.toggle(item.value)}>{children}<span aria-hidden="true">+</span></button>; }
const AccordionItemContext = createContext<{ value: string; toggle: (value: string) => void }>({ value: "", toggle: () => {} });
export function AccordionContent({ className, children }: { className?: string; children: ReactNode }) { const item = useContext(AccordionItemContext); const accordion = useContext(AccordionContext); return accordion.open.includes(item.value) ? <div className={cn("pb-4", className)}>{children}</div> : null; }

import { InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Checkbox({ className, onCheckedChange, ...props }: InputHTMLAttributes<HTMLInputElement> & { onCheckedChange?: (checked: boolean) => void }) {
  return <input type="checkbox" className={cn("h-4 w-4 accent-primary", className)} onChange={(event) => onCheckedChange?.(event.target.checked)} {...props} />;
}

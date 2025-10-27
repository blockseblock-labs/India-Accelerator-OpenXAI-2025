import { SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "h-10 w-full rounded-xl border border-gray-300 bg-white px-3 text-sm",
        "focus-visible:ring-2 focus-visible:ring-indigo-400",
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
}

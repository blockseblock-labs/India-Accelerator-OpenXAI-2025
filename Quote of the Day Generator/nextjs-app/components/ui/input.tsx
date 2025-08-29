import { InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-10 w-full rounded-xl border border-gray-300 bg-white px-3 text-sm placeholder:text-gray-400",
        "focus-visible:ring-2 focus-visible:ring-indigo-400",
        className
      )}
      {...props}
    />
  );
}

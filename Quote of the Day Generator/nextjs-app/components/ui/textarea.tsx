import { TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "min-h-[120px] w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm",
        "focus-visible:ring-2 focus-visible:ring-indigo-400",
        className
      )}
      {...props}
    />
  );
}

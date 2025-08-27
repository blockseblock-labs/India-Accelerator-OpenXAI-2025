interface TodoLogoProps {
  size?: "sm" | "md" | "lg"
  showText?: boolean
  className?: string
}

export function TodoLogo({ size = "md", showText = true, className = "" }: TodoLogoProps) {
  const sizeClasses = {
    sm: "w-6 h-6",
    md: "w-8 h-8",
    lg: "w-12 h-12",
  }

  const textSizeClasses = {
    sm: "text-sm",
    md: "text-lg",
    lg: "text-2xl",
  }

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className={`${sizeClasses[size]} relative flex items-center justify-center`}>
        {/* Chat bubble background */}
        <div className="absolute inset-0 bg-primary rounded-full shadow-lg"></div>
        {/* Checkmark */}
        <svg
          className="relative z-10 w-1/2 h-1/2 text-white"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          strokeWidth={3}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </div>

      {showText && <span className={`font-bold text-foreground ${textSizeClasses[size]}`}>Todo</span>}
    </div>
  )
}

// Alternative minimal "T" logo for compact spaces
export function TodoIconMinimal({ size = "md", className = "" }: Pick<TodoLogoProps, "size" | "className">) {
  const sizeClasses = {
    sm: "w-6 h-6 text-xs",
    md: "w-8 h-8 text-sm",
    lg: "w-12 h-12 text-lg",
  }

  return (
    <div
      className={`${sizeClasses[size]} bg-primary text-white rounded-lg flex items-center justify-center font-bold shadow-lg ${className}`}
    >
      T
    </div>
  )
}

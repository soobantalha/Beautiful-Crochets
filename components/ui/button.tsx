import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-[#2A211B] text-[#FAF6F0] hover:bg-[#C08457] dark:bg-[#D9A67A] dark:text-[#14100D] dark:hover:bg-[#E8C4A0] shadow-sm",
        primary:
          "bg-[#C08457] text-white hover:bg-[#6B4E3D] dark:bg-[#D9A67A] dark:text-[#14100D] dark:hover:bg-[#E8C4A0] shadow-sm",
        secondary:
          "bg-[#E8C4A0]/45 text-[#2A211B] hover:bg-[#E8C4A0]/70 dark:bg-[#251E19] dark:text-[#FAF6F0] dark:hover:bg-[#332922]",
        outline:
          "border border-[var(--border-warm)] bg-transparent text-[var(--text)] hover:border-[var(--primary)] hover:bg-[var(--accent)]/15",
        ghost:
          "text-[var(--text)] hover:bg-[var(--accent)]/20 hover:text-[var(--text)]",
        destructive:
          "bg-[#B23A3A] text-white hover:bg-[#922B2B]",
        link: "text-[var(--primary)] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-11 px-6 py-2.5",
        sm: "h-9 px-4 text-xs",
        lg: "h-13 px-8 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };

import { forwardRef, type AnchorHTMLAttributes } from "react";
import { clsx } from "clsx";
import { cva, type VariantProps } from "class-variance-authority";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.97]",
  {
    variants: {
      variant: {
        primary: "bg-brand text-white hover:bg-brand-dim shadow-lg shadow-brand/25",
        outline:
          "border border-line bg-white/5 text-foreground hover:bg-white/10 hover:border-white/20",
        ghost: "bg-transparent text-foreground hover:bg-white/8",
        glass: "glass border border-white/10 text-foreground hover:bg-white/10",
      },
      size: {
        sm: "h-9 px-4 text-sm",
        md: "h-11 px-6 text-sm",
        lg: "h-13 px-8 text-base",
        icon: "h-10 w-10 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={clsx(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
);
Button.displayName = "Button";

type ButtonLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> &
  VariantProps<typeof buttonVariants>;

function ButtonLink({ className, variant, size, ...props }: ButtonLinkProps) {
  return (
    <a className={clsx(buttonVariants({ variant, size }), className)} {...props} />
  );
}

export { Button, ButtonLink, buttonVariants };
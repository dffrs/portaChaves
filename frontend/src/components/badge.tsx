import { DetailedHTMLProps, forwardRef, PropsWithChildren } from "react";
import { clnames } from "../util";

type Variant = "success" | "error" | "warning" | "neutral";

type Props = DetailedHTMLProps<
  React.HTMLAttributes<HTMLSpanElement>,
  HTMLSpanElement
> & { variant: Variant };

const vari: Record<Variant, string> = {
  success: "base-success ink-success",
  error: "base-error ink-error",
  warning: "base-warning ink-warning",
  neutral: "base-dim ink-muted",
};

export const Badge = forwardRef<HTMLSpanElement, PropsWithChildren<Props>>(
  ({ children, variant, className, ...rest }, ref) => {
    return (
      <span
        ref={ref}
        className={clnames("badge", vari[variant], className)}
        {...rest}
      >
        {children}
      </span>
    );
  },
);

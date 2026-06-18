import { ButtonHTMLAttributes, forwardRef, PropsWithChildren } from "react";
import { clnames } from "../util";

type Variant = "main" | "secondary";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant: Variant;
};

const vari: Record<Variant, string> = {
  main: "base ink",
  secondary: "base-deep ink",
};

export const Button = forwardRef<HTMLButtonElement, PropsWithChildren<Props>>(
  ({ children, variant, className, ...rest }, ref) => {
    return (
      <button
        ref={ref}
        className={clnames("button", className, vari[variant])}
        {...rest}
      >
        {children}
      </button>
    );
  },
);

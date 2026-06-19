import { forwardRef, HTMLAttributes, PropsWithChildren } from "react";
import { clnames } from "../util";

type Props = HTMLAttributes<HTMLElement> & {};

export const Nav = forwardRef<HTMLElement, PropsWithChildren<Props>>(
  ({ children, className, ...rest }, ref) => {
    return (
      <nav ref={ref} className={clnames("nav", className)} {...rest}>
        {children}
      </nav>
    );
  },
);

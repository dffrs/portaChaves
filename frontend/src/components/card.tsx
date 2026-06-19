import { forwardRef, HTMLAttributes, PropsWithChildren } from "react";
import { clnames } from "../util";

type Props = HTMLAttributes<HTMLElement> & {};

export const Card = forwardRef<HTMLDivElement, PropsWithChildren<Props>>(
  ({ children, className, ...rest }, ref) => {
    return (
      <section ref={ref} className={clnames("card", className)} {...rest}>
        {children}
      </section>
    );
  },
);

import { FunctionComponent, HTMLAttributes, PropsWithChildren } from "react";
import { clnames } from "../util";

type Variant = "main" | "secondary";

type Props = HTMLAttributes<HTMLButtonElement> & {
  variant: Variant;
};

const vari: Record<Variant, string> = {
  main: "bg-main",
  secondary: "bg-secondary",
};

export const Button: FunctionComponent<PropsWithChildren<Props>> = ({
  children,
  variant,
  ...rest
}) => {
  return (
    <button className={clnames("button", vari[variant])} {...rest}>
      {children}
    </button>
  );
};

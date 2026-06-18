import { FunctionComponent, PropsWithChildren } from "react";

export const Nav: FunctionComponent<PropsWithChildren> = ({ children }) => {
  return <nav className="nav">{children}</nav>;
};

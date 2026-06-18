import { FunctionComponent, PropsWithChildren } from "react";

export const Layout: FunctionComponent<PropsWithChildren> = ({ children }) => {
  return <main className="layout">{children}</main>;
};

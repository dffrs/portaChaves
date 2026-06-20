import { DetailedHTMLProps, PropsWithChildren } from "react";
import { clnames } from "../util";

type SidebarProps = {};
export const Sidebar = ({ children }: PropsWithChildren<SidebarProps>) => {
  return (
    <aside className="aside">
      <div className="aside-container">{children}</div>
    </aside>
  );
};

type SidebarHeaderProps = DetailedHTMLProps<
  React.HTMLAttributes<HTMLSpanElement>,
  HTMLSpanElement
> & {};
Sidebar.Header = ({
  children,
  className,
  ...rest
}: PropsWithChildren<SidebarHeaderProps>) => {
  return (
    <span className={clnames("aside-header", className)} {...rest}>
      {children}
    </span>
  );
};

type SidebarOptionsProps = DetailedHTMLProps<
  React.HTMLAttributes<HTMLUListElement>,
  HTMLUListElement
> & {};
Sidebar.Options = ({
  children,
  className,
  ...rest
}: PropsWithChildren<SidebarOptionsProps>) => {
  return (
    <ul className={clnames("aside-options", className)} {...rest}>
      {children}
    </ul>
  );
};

type SidebarOptionProps = DetailedHTMLProps<
  React.HTMLAttributes<HTMLLIElement>,
  HTMLLIElement
> & {};
Sidebar.Option = ({
  children,
  className,
  ...rest
}: PropsWithChildren<SidebarOptionProps>) => {
  return (
    <li className={clnames("aside-option", className)} {...rest}>
      {children}
    </li>
  );
};

type SidebarSummaryProps = DetailedHTMLProps<
  React.HTMLAttributes<HTMLDivElement>,
  HTMLDivElement
> & {};
Sidebar.Summary = ({
  children,
  className,
  ...rest
}: PropsWithChildren<SidebarSummaryProps>) => {
  return (
    <div className={clnames("aside-summary", className)} {...rest}>
      {children}
    </div>
  );
};

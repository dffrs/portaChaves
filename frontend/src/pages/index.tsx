import { FunctionComponent } from "react";
import { type Pages } from "../util";

type Props = {
  page: Pages;
};

export const PageContent: FunctionComponent<Props> = ({ page }) => {
  return <section className="w-full">This is page {page}</section>;
};

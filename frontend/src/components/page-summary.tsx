import { Badge } from "./";
import { GetKeysSummary } from "../../wailsjs/go/main/App";
import { useQuery } from "../hooks";

type Summary = Record<string, number>;

type PageSummaryContentProps = {
  summary: Summary | null;
};

const PageSummaryContent = ({ summary }: PageSummaryContentProps) => (
  <>
    <p className="font-sm weight-md ink-muted">RESUMO</p>
    <span className="d-flex x-space-between y-center w-full">
      <p>Ausentes</p>
      <Badge variant="error">
        <p className="slideIn">
          {summary == null ? "..." : summary["error"] || "?"}
        </p>
      </Badge>
    </span>
    <span className="d-flex x-space-between y-center w-full">
      <p>Com obs.</p>
      <Badge variant="warning">
        <p className="slideIn">
          {summary == null ? "..." : summary["warning"] || "?"}
        </p>
      </Badge>
    </span>
    <span className="d-flex x-space-between y-center w-full">
      <p>Disponíveis</p>
      <Badge variant="success">
        <p className="slideIn">
          {summary == null ? "..." : summary["success"] || "?"}
        </p>
      </Badge>
    </span>
  </>
);

export const PageSummary = () => {
  const summary = useQuery({ fn: GetKeysSummary, key: "getKeysSummary" });

  return <PageSummaryContent summary={summary} />;
};

export const PageSummaryFallback = () => <PageSummaryContent summary={null} />;

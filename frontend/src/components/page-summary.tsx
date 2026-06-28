import { Badge } from "./";
import { GetKeysSummary } from "../../wailsjs/go/main/App";
import { useQuery } from "../hooks";

type Variant = "error" | "warning" | "success";
type SummaryStatus = {
  label: string;
  variant: Variant;
  key: Variant;
};

const SUMMARY_STATUS: SummaryStatus[] = [
  { label: "Ausentes", variant: "error", key: "error" },
  { label: "Com obs.", variant: "warning", key: "warning" },
  { label: "Disponíveis", variant: "success", key: "success" },
];

type PageSummaryContentProps = {
  summary: Record<Variant, number> | null;
};

const PageSummaryContent = ({ summary }: PageSummaryContentProps) => (
  <>
    <p className="font-sm weight-md ink-muted">RESUMO</p>
    {SUMMARY_STATUS.map(({ label, variant, key }) => (
      <span key={key} className="d-flex x-space-between y-center w-full">
        <p>{label}</p>
        <Badge variant={variant}>
          <p className="slideIn">
            {summary == null ? "..." : (summary[key] ?? "?")}
          </p>
        </Badge>
      </span>
    ))}
  </>
);

export const PageSummary = () => {
  const summary = useQuery({ fn: GetKeysSummary, key: "getKeysSummary" });

  return <PageSummaryContent summary={summary} />;
};

// NOTE: 'null' means that it's still loading. I know, it's bad, but I'm too lazy to change it now...
export const PageSummaryFallback = () => <PageSummaryContent summary={null} />;

import { CircleX } from "lucide-react";
import { FunctionComponent } from "react";

export const Error: FunctionComponent<{
  error: string | null;
  className?: string;
}> = ({ error, className }) => {
  if (!error) return null;

  return (
    <div className={className}>
      <span className="w-full d-flex y-center base-error g-sm p-sm ink-error borr-md weight-md">
        <CircleX size={18}></CircleX>
        <p className="font-sm">{error}</p>
      </span>
    </div>
  );
};

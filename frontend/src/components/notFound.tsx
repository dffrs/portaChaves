import { Search } from "lucide-react";
import { FunctionComponent } from "react";

export const NotFound: FunctionComponent<{ message?: string }> = ({
  message = "Nenhum resultado encontrado",
}) => {
  return (
    <div
      key="no-data"
      className="w-full slideIn d-flex y-center x-center ink-muted g-sm p-lg"
    >
      <Search size={50} />
      <p className="font-lg weight-md">{message}</p>
    </div>
  );
};

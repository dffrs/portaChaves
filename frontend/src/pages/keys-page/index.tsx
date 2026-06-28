import { type FunctionComponent } from "react";
import { Table, usePopover } from "../../components";
import { columns } from "./util";
import { Key } from "lucide-react";
import { Summary } from "./summary";
import { GetKeys } from "../../../wailsjs/go/main/App";
import { useQuery } from "../../hooks";

export const KeysPage: FunctionComponent = () => {
  const { open } = usePopover();

  const rows = useQuery({ fn: GetKeys, key: "getKeys" });

  return (
    <div className="w-full slideIn">
      <Table
        columns={columns}
        rows={rows}
        onRowClick={(row) => {
          open({
            title: String(row.keyName),
            icon: <Key />,
            content: <Summary row={row} />,
          });
        }}
      />
    </div>
  );
};

import { type FunctionComponent } from "react";
import { Card, Table, usePopover } from "../../components";
import { columns, rows, Status } from "./util";
import { Key } from "lucide-react";

export const KeysPage: FunctionComponent = () => {
  const { open } = usePopover();

  return (
    <div className="w-full slideIn">
      <Table
        columns={columns}
        rows={rows}
        onRowClick={(row) => {
          open({
            title: String(row.keyCode),
            icon: <Key />,
            content: (
              <div
                className="d-flex y-start flex-column w-full"
                style={{ width: "250px" }}
              >
                <span className="d-flex flex-column p-sm y-start g-sm">
                  <p className="font-md ink-muted">Estado</p>
                  <span className="font-sm ink-dim">
                    {<Status value={row.status} />}
                  </span>
                </span>
                <span className="d-flex flex-column p-sm y-start g-sm w-full">
                  <p className="font-md ink-muted">Porta que Abre</p>
                  <Card className="base d-flex flex-column y-start g-sm p-sm">
                    <p className="font-sm weight-md ink-base">
                      {String(row.keyCode)}
                    </p>
                    <p className="font-sm ink-dim text-start">
                      {String(row.door)}
                    </p>
                  </Card>
                </span>
                <span className="d-flex flex-column p-sm y-start g-sm w-full">
                  <p className="font-md ink-muted">Localizacao</p>
                  <Card className="base d-flex flex-column y-start g-sm p-sm">
                    <p className="font-sm weight-md ink-base">
                      {String(row.cabinet)}
                    </p>
                  </Card>
                </span>
                <span className="d-flex flex-column p-sm y-start g-sm">
                  <p className="font-md ink-muted">Quantidade</p>
                  <p className="font-lg ink-base">
                    {String(row.quantity)}{" "}
                    <span className="font-sm ink-dim">
                      {Number(row.quantity) === 1 ? "chave" : "chaves"}
                    </span>
                  </p>
                </span>
              </div>
            ),
          });
        }}
      />
    </div>
  );
};

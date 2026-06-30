import { FunctionComponent } from "react";
import { db } from "../../../wailsjs/go/models.ts";
import { Archive, Building2, Key, MapPin } from "lucide-react";
import { Badge, Card } from "../../components";

export const Summary: FunctionComponent<{
  row: db.ResultForDoorsPage;
  keys: db.ResultForKeysPage[];
}> = ({ row, keys }) => (
  <div className="d-flex y-start flex-column w-full" style={{ width: "250px" }}>
    <span className="d-flex flex-column p-sm y-start g-sm w-full">
      <p className="font-md ink-muted">Descrição</p>
      <p className="font-sm ink-dim text-start">
        {String(row.doorDescription) || "Sem info."}
      </p>
    </span>
    <span className="d-flex flex-column p-sm y-start g-sm">
      <p className="font-md ink-muted">Piso</p>
      <span className="d-flex y-center g-sm font-sm ink-dim">
        <Building2 size={15} />
        <p>{String(row.floor)}</p>
      </span>
    </span>
    <span className="d-flex flex-column p-sm y-start g-sm">
      <p className="font-md ink-muted">Zona</p>
      <span className="d-flex y-center g-sm font-sm ink-dim">
        <MapPin size={15} />
        <p>{String(row.zone)}</p>
      </span>
    </span>
    <span className="d-flex flex-column p-sm y-start g-sm">
      <p className="font-md ink-muted">Total de Chaves</p>
      <p className="font-lg ink-base">
        {String(row.keyQuantity)}{" "}
        <span className="font-sm ink-dim">
          {Number(row.keyQuantity) === 1 ? "chave" : "chaves"}
        </span>
      </p>
    </span>
    <span className="d-flex flex-column p-sm y-start g-sm w-full">
      <p className="font-md ink-muted">Chaves</p>
      <ul className="d-flex flex-column g-sm w-full">
        {keys.map((key) => (
          <li
            key={key.keyName + key.locker}
            className="d-flex w-full flex-column g-sm y-start"
          >
            <Card className="base d-flex flex-column y-start g-sm p-sm">
              <p className="font-sm weight-md ink-base d-flex y-center x-space-between w-full">
                {key.keyName}
                <Badge variant="neutral" className="font-sm">
                  <Key size={15} />
                  {key.quantity}
                </Badge>
              </p>
              <p className="font-sm ink-dim text-start">
                {key.doorDescription}
              </p>

              <span
                className="d-flex y-center g-sm font-sm ink-dim"
                style={{ paddingTop: "var(--spacing-sm)" }}
              >
                <Archive size={15} />
                <p>{key.locker}</p>
              </span>
            </Card>
          </li>
        ))}
      </ul>
    </span>
  </div>
);

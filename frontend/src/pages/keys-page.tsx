import { ComponentProps, FunctionComponent } from "react";
import { Badge } from "../components";
import { Archive, CircleAlert, CircleCheck, CircleX } from "lucide-react";

const columns: {
  title: string;
  key: string;
  Renderer?: FunctionComponent<{ value: unknown }>;
}[] = [
  {
    key: "keyCode",
    title: "Chave Nº",
    Renderer: ({ value }) => {
      return (
        <p className="weight-lg">
          <i>#</i> {String(value)}
        </p>
      );
    },
  },
  { key: "door", title: "Porta" },
  {
    key: "cabinet",
    title: "Armário",
    Renderer: ({ value }) => {
      return (
        <Badge variant="neutral">
          <Archive size={15} />
          <p>{String(value)}</p>
        </Badge>
      );
    },
  },
  { key: "quantity", title: "Qtd." },
  {
    key: "status",
    title: "Estado",
    Renderer: ({ value }) => {
      const valueToLower = String(value).toLowerCase();

      let Icon: FunctionComponent<ComponentProps<typeof CircleAlert>> = () =>
        null;
      let variant: ComponentProps<typeof Badge>["variant"] = "neutral";
      let content = value;

      switch (valueToLower) {
        case "success":
          Icon = (props) => <CircleCheck {...props} />;
          variant = "success";
          content = "Disponível";
          break;

        case "warning":
          Icon = (props) => <CircleAlert {...props} />;
          variant = "warning";
          content = "Observação";
          break;
        case "error":
          Icon = (props) => <CircleX {...props} />;
          variant = "error";
          content = "Ausente";
          break;

        default:
          break;
      }

      return (
        <Badge variant={variant}>
          <Icon size={15} />
          <p>{String(content)}</p>
        </Badge>
      );
    },
  },
];

const rows: Record<string, unknown>[] = [
  {
    keyCode: "ZB 0.01",
    door: "Arrecadação da administração entre piso-1 e piso 0",
    cabinet: "Chaveiro A",
    quantity: 1,
    status: "success",
  },
  {
    keyCode: "ZB 0.02",
    door: "Arrecadação da administração entre piso0 e piso 2",
    cabinet: "Chaveiro B",
    quantity: 0,
    status: "error",
  },
  {
    keyCode: "ZB 0.03",
    door: "Sala de reuniões - piso 1",
    cabinet: "Chaveiro C",
    quantity: 2,
    status: "success",
  },
  {
    keyCode: "ZB 0.04",
    door: "Depósito - piso -1",
    cabinet: "Chaveiro A",
    quantity: 1,
    status: "warning",
  },
  {
    keyCode: "ZB 0.05",
    door: "Escritório 4 - piso 2",
    cabinet: "Chaveiro B",
    quantity: 3,
    status: "success",
  },
];

export const KeysPage: FunctionComponent = () => {
  return (
    <div className="w-full slideIn">
      <table className="table">
        <thead className="thead">
          <tr className="thead-tr">
            {columns.map((col) => (
              <th className="th" key={col.key}>
                {col.title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="tbody">
          {rows.map((row, i) => (
            <tr className="tbody-tr" key={i}>
              {columns.map((col) => (
                <td className="td" key={col.key}>
                  {col.Renderer ? (
                    <col.Renderer value={row[col.key]} />
                  ) : (
                    <p>{String(row[col.key] ?? "")}</p>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

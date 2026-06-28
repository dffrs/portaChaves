import { Archive, CircleAlert, CircleCheck, CircleX } from "lucide-react";
import { FunctionComponent, ComponentProps } from "react";
import { TableColumn, Badge } from "../../components";

export const Status: FunctionComponent<{
  value: unknown;
  variant?: "normal" | "icon";
}> = ({ value, variant: _variant = "normal" }) => {
  const valueToLower = String(value).toLowerCase();

  let Icon: FunctionComponent<ComponentProps<typeof CircleAlert>> = () => null;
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
      {_variant === "icon" ? null : <p>{String(content)}</p>}
    </Badge>
  );
};

export const columns = [
  {
    key: "keyName",
    title: "Chave Nº",
    Renderer: ({ value }) => {
      return (
        <p className="weight-lg">
          <i>#</i> {String(value)}
        </p>
      );
    },
  },
  { key: "doorDescription", title: "Porta" },
  {
    key: "locker",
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
    Renderer: Status,
  },
] as const satisfies TableColumn[];

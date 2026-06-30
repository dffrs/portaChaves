import { CircleAlert, CircleCheck, CircleX } from "lucide-react";
import { FunctionComponent, ComponentProps } from "react";
import { Badge } from "./badge";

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

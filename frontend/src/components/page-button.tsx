import {
  Archive,
  Building2,
  DoorClosed,
  Key,
  LucideIcon,
  MapPin,
} from "lucide-react";
import { PAGES, Pages } from "../util";
import { QueryKey, useQuery } from "../hooks";
import { Badge, Button } from "./";
import * as DB from "../../wailsjs/go/main/App.js";
import { ComponentProps } from "react";

type PageButtonConfig = {
  id: Pages;
  name: string;
  queryKey: QueryKey;
  fn: () => Promise<number>;
  Icon: LucideIcon;
};

export const PAGE_BUTTONS: PageButtonConfig[] = [
  {
    id: PAGES.KEYS,
    name: "Chaves",
    queryKey: "numberOfKeys",
    fn: DB.GetNumberOfKeys,
    Icon: Key,
  },
  {
    id: PAGES.DOORS,
    name: "Portas",
    queryKey: "numberOfDoors",
    fn: DB.GetNumberOfDoors,
    Icon: DoorClosed,
  },
  {
    id: PAGES.FLOORS,
    name: "Pisos",
    queryKey: "numberOfFloors",
    fn: DB.GetNumberOfFloors,
    Icon: Building2,
  },
  {
    id: PAGES.ZONES,
    name: "Zonas",
    queryKey: "numberOfZones",
    fn: DB.GetNumberOfZones,
    Icon: MapPin,
  },
  {
    id: PAGES.LOCKERS,
    name: "Armários",
    queryKey: "numberOfLockers",
    fn: DB.GetNumberOfLockers,
    Icon: Archive,
  },
];

type PageButtonProps = PageButtonConfig & ComponentProps<typeof Button>;

const PageButtonContent = ({
  id,
  name,
  Icon,
  onClick,
  quantity,
  variant,
}: Omit<PageButtonProps, "queryKey" | "fn"> & {
  quantity: React.ReactNode;
}) => (
  <Button
    id={id}
    className="w-full font-md"
    onClick={onClick}
    variant={variant}
  >
    <span className="d-flex y-center g-md">
      <Icon className="ink-muted borr-md" />
      <p>{name}</p>
    </span>
    <Badge variant="neutral">
      <p className="slideIn">{quantity}</p>
    </Badge>
  </Button>
);

export const PageButton = ({ queryKey, fn, ...props }: PageButtonProps) => {
  const quantity = useQuery({ key: queryKey, fn });

  return <PageButtonContent {...props} quantity={quantity} />;
};

export const PageButtonFallback = (
  props: Omit<PageButtonProps, "queryKey" | "fn">,
) => <PageButtonContent {...props} quantity="…" />;

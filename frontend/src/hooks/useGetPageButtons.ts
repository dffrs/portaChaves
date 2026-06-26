import { Key, DoorClosed, Archive } from "lucide-react";
import { PAGES, Pages } from "../util";
import { ComponentProps, FunctionComponent, useMemo } from "react";
import * as DB from "./../../wailsjs/go/main/App.js";
import { useQuery } from "../hooks";

type PageButtons = {
  id: Pages;
  name: string;
  quantity: number;
  Icon: FunctionComponent<ComponentProps<typeof Key>>;
};

export const useGetPageButtons = (): PageButtons[] => {
  const numberOfKeys = useQuery({
    fn: DB.GetNumberOfKeys,
    key: "numberOfKeys",
  });

  const numberOfDoors = useQuery({
    fn: DB.GetNumberOfDoors,
    key: "numberOfDoors",
  });

  const numberOfLockers = useQuery({
    fn: DB.GetNumberOfLockers,
    key: "numberOfLockers",
  });

  return useMemo(
    () => [
      {
        id: PAGES.KEYS,
        name: "Chaves",
        quantity: numberOfKeys,
        Icon: Key,
      },
      {
        id: PAGES.DOORS,
        name: "Portas",
        quantity: numberOfDoors,
        Icon: DoorClosed,
      },
      {
        id: PAGES.LOCKERS,
        name: "Armários",
        quantity: numberOfLockers,
        Icon: Archive,
      },
    ],
    [numberOfDoors, numberOfKeys, numberOfLockers],
  );
};

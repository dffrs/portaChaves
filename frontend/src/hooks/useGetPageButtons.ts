import { Key, DoorClosed, Archive } from "lucide-react";
import { PAGES, Pages } from "../util";
import { ComponentProps, FunctionComponent, useEffect, useState } from "react";
import * as DB from "./../../wailsjs/go/main/App.js";

type PageButtons = {
  id: Pages;
  name: string;
  quantity: number;
  Icon: FunctionComponent<ComponentProps<typeof Key>>;
};

export const useGetPageButtons = (): PageButtons[] => {
  const [buttons, setButtons] = useState<PageButtons[]>(() => []);

  useEffect(() => {
    (async () => {
      const numberOfKeys = await DB.GetNumberOfKeys();
      const numberOfDoors = await DB.GetNumberOfDoors();
      const numberOfLockers = await DB.GetNumberOfLockers();

      setButtons([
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
      ]);
    })();
  }, []);

  return buttons;
};

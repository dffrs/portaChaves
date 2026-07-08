import { useState, useEffect, useMemo } from "react";
import { GetZonesForFloor } from "../../wailsjs/go/main/App";
import { db } from "../../wailsjs/go/models";

export const useGetZonesForFloor = () => {
  const [floorID, setFloorID] = useState("");
  const [zoneID, setZoneID] = useState("");

  const [zones, setZones] = useState<db.Zone[]>([]);

  useEffect(() => {
    if (!floorID) {
      setZones([]);
      setZoneID("");
      return;
    }

    GetZonesForFloor(Number(floorID)).then((result) => {
      setZones(result);
      setZoneID("");
    });
  }, [floorID]);

  return useMemo(
    () => ({
      floorID,
      zoneID,
      zones,
      onFloorChange: setFloorID,
      onZoneChange: setZoneID,
    }),
    [floorID, zoneID, zones],
  );
};

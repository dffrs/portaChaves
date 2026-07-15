import { use, useCallback, useMemo, useSyncExternalStore } from "react";

export type QueryKey =
  | "numberOfKeys"
  | "numberOfDoors"
  | "numberOfLockers"
  | "numberOfFloors"
  | "numberOfZones"
  | "getArchivesWithKeys"
  | "getKeysSummary"
  | "getKeys"
  | "getDoors"
  | "getFloors"
  | "getZones"
  | "getZonesByFloor"
  | "getFloorsMetadata"
  | "getZonesMetadata";

const createQueryCacheSystem = <K extends string>() => {
  const cache = {} as Record<K, Promise<unknown>>;
  const fetchers = {} as Record<K, () => Promise<unknown>>;
  const versions = {} as Record<K, number>;
  const listeners = {} as Record<K, (() => void)[]>;

  const subscribe = (key: K, reactListener: () => void) => {
    listeners[key] ??= [];

    listeners[key].push(reactListener);
    return () => {
      listeners[key] = listeners[key].filter((rL) => rL !== reactListener);
    };
  };

  const useQuery = <T>({ fn, key }: { fn: () => Promise<T>; key: K }): T => {
    const sub = useMemo(() => (rl: () => void) => subscribe(key, rl), [key]);
    const getSnapshot = useCallback(() => versions[key] ?? 0, [key]);

    useSyncExternalStore(sub, getSnapshot, getSnapshot);

    useMemo(() => {
      fetchers[key] = fn;

      if (!(key in cache)) {
        cache[key] = fn();
      }
    }, [fn, key]);

    return use(cache[key] as Promise<T>);
  };

  const invalidateKey = (...keys: K[]) => {
    keys.forEach((key) => {
      const fn = fetchers[key];
      if (!fn) {
        return;
      }

      cache[key] = fn();
      versions[key] = (versions[key] ?? 0) + 1;

      for (const reactListener of listeners[key] ?? []) {
        reactListener();
      }
    });
  };

  return {
    cache,
    useQuery,
    invalidateKey,
  };
};

export const { cache, useQuery, invalidateKey } =
  createQueryCacheSystem<QueryKey>();

export * from "./constants.ts";
export * from "./deep-equal.ts";
export * from "./translateError.ts";

type ClassValue =
  | string
  | number
  | null
  | undefined
  | boolean
  | ClassValue[]
  | Record<string, unknown>;

function clnames(...args: ClassValue[]): string {
  const classes: string[] = [];

  for (const arg of args) {
    if (!arg) continue;

    if (typeof arg === "string" || typeof arg === "number") {
      classes.push(String(arg));
      continue;
    }

    if (Array.isArray(arg)) {
      const inner = clnames(...arg);
      if (inner) classes.push(inner);
      continue;
    }

    if (typeof arg === "object") {
      for (const [key, value] of Object.entries(arg)) {
        if (value) classes.push(key);
      }
    }
  }

  return classes.join(" ");
}

export { clnames };

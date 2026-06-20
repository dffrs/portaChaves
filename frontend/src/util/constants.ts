export const PAGES = {
  HOME_PAGE: "home",
  KEYS: "keys",
  DOORS: "doors",
  LOCKERS: "lockers",
} as const;
export type Pages = (typeof PAGES)[keyof typeof PAGES];

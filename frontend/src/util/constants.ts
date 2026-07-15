export const PAGES = {
  HOME_PAGE: "home",
  KEYS: "Chaves",
  DOORS: "Portas",
  LOCKERS: "Armários",
  FLOORS: "Pisos",
  ZONES: "Zonas",
} as const;

export type Pages = (typeof PAGES)[keyof typeof PAGES];

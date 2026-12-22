import cabins from "./cabins.json";
import { chalet } from "./chalet-data";

export type Stay = (typeof cabins)[number];
export const stays = [...cabins, chalet];
export const resortCabins = cabins.filter((unit) => unit.property === "resort");
export const stayKey = (unit: Stay) => (unit.property === "chalet" ? "chalet" : String(unit.id));
const byKey = new Map(stays.map((unit) => [stayKey(unit), unit]));
export const validSelection = (key: string) => byKey.has(key);
export const selectedStay = (key: string) => byKey.get(key)!;
export const selectionName = (key: string) => (key === "chalet" ? "الشاليه" : selectedStay(key).name);

// Stable booking keys shared by filters, rates, offers and eligible services.
export const sections = {
  first: { key: "20", label: "القسم الأول" },
  second: { key: "21", label: "القسم الثاني" },
};
export const staySections = Object.values(sections).map(({ key }) => selectedStay(key));
export function shortSelectionName(key: string) {
  return Object.values(sections).find((section) => section.key === key)?.label ?? selectionName(key);
}

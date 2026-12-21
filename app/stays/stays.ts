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

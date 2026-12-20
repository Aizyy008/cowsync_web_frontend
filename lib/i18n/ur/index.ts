/**
 * The Urdu catalogue, keyed by the English text. Server code may import from here; client code receives only the
 * part its area needs, from the nearest layout, so an English page never downloads Urdu text.
 *
 * Written by the CowSync team. A native Urdu reader should review every new line before it is promoted.
 */
import type { Dict } from "../index";
import { UR_COMMON } from "./common";
import { UR_PUBLIC_ONLY } from "./public";
import { UR_CONSOLE_ONLY } from "./console";
import { UR_FARM_ONLY } from "./farm";
import { UR_ADMIN_ONLY } from "./admin";

export { UR_COMMON };
export const UR_PUBLIC: Dict = { ...UR_COMMON, ...UR_PUBLIC_ONLY };
// export const UR_FARM: Dict = { ...UR_COMMON, ...UR_FARM_ONLY };
// export const UR_ADMIN: Dict = { ...UR_COMMON, ...UR_ADMIN_ONLY };
// export const UR_ALL: Dict = { ...UR_COMMON, ...UR_PUBLIC_ONLY, ...UR_FARM_ONLY, ...UR_ADMIN_ONLY };
/** The workspaces share the console kit (dialogs, tables, pager, states), so both get its catalogue. */
export const UR_FARM: Dict = { ...UR_COMMON, ...UR_CONSOLE_ONLY, ...UR_FARM_ONLY };
export const UR_ADMIN: Dict = { ...UR_COMMON, ...UR_CONSOLE_ONLY, ...UR_ADMIN_ONLY };
export const UR_ALL: Dict = { ...UR_COMMON, ...UR_PUBLIC_ONLY, ...UR_CONSOLE_ONLY, ...UR_FARM_ONLY, ...UR_ADMIN_ONLY };

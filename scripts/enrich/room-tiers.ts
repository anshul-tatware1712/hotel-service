export type RoomTypeName = "SINGLE" | "DOUBLE" | "FAMILY" | "DELUXE" | "SUITE";

export const TIER_MULTIPLIER: Readonly<Record<RoomTypeName, number>> = {
  SINGLE: 0.7,
  DOUBLE: 1,
  FAMILY: 1.25,
  DELUXE: 1.5,
  SUITE: 2,
};

export const OFFERED_TYPES: readonly RoomTypeName[] = ["DOUBLE", "DELUXE", "SUITE"];

export const NEW_CATEGORY_ROOM_COUNT = 3;

export function tierPrice(basePrice: number, type: RoomTypeName): number {
  return Math.max(1, Math.round(basePrice * TIER_MULTIPLIER[type]));
}

export function missingTypes(existing: readonly string[]): RoomTypeName[] {
  return OFFERED_TYPES.filter((type) => !existing.includes(type));
}

/**
 * Single source of truth for equipment types used across the app.
 * These names must match what's stored in the database and user settings.
 */

export const EQUIPMENT_LIST = [
  'barbell',
  'dumbbell',
  'kettlebell',
  'pullup bar',
  'rings',
  'box',
  'rope',
  'medicine ball',
  'bike',
  'rower',
  'ski erg',
  'rig',
  'ghd',
  'jump rope',
] as const;

export type EquipmentType = typeof EQUIPMENT_LIST[number];

/**
 * Icon mapping for equipment types.
 * Uses MaterialCommunityIcons names.
 */
export const EQUIPMENT_ICONS: Record<EquipmentType, string> = {
  'barbell': 'weight-lifter',
  'dumbbell': 'dumbbell',
  'kettlebell': 'kettlebell',
  'pullup bar': 'human-handsup',
  'rings': 'circle-double',
  'box': 'cube-outline',
  'rope': 'sine-wave',
  'medicine ball': 'basketball',
  'bike': 'bike',
  'rower': 'rowing',
  'ski erg': 'ski',
  'rig': 'view-grid-outline',
  'ghd': 'seat-recline-normal',
  'jump rope': 'jump-rope',
};

/**
 * Get the total number of equipment types.
 */
export const EQUIPMENT_COUNT = EQUIPMENT_LIST.length;

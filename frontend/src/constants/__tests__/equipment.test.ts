import { EQUIPMENT_LIST, EQUIPMENT_ICONS, EQUIPMENT_COUNT, EquipmentType } from '../equipment';

describe('Equipment Constants', () => {
  describe('EQUIPMENT_LIST', () => {
    it('has 14 equipment types', () => {
      expect(EQUIPMENT_LIST.length).toBe(14);
      expect(EQUIPMENT_COUNT).toBe(14);
    });

    it('contains all expected equipment', () => {
      const expectedEquipment = [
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
      ];

      expectedEquipment.forEach(equipment => {
        expect(EQUIPMENT_LIST).toContain(equipment);
      });
    });

    it('uses space-separated names for multi-word equipment', () => {
      expect(EQUIPMENT_LIST).toContain('pullup bar');
      expect(EQUIPMENT_LIST).toContain('medicine ball');
      expect(EQUIPMENT_LIST).toContain('ski erg');
      expect(EQUIPMENT_LIST).toContain('jump rope');
    });

    it('does NOT use camelCase for multi-word equipment', () => {
      const invalidCamelCaseNames = ['pullupBar', 'medicineBall', 'skiErg', 'jumpRope'];
      invalidCamelCaseNames.forEach(name => {
        expect(EQUIPMENT_LIST).not.toContain(name);
      });
    });
  });

  describe('EQUIPMENT_ICONS', () => {
    it('has an icon for every equipment type', () => {
      EQUIPMENT_LIST.forEach(equipment => {
        expect(EQUIPMENT_ICONS[equipment]).toBeDefined();
        expect(typeof EQUIPMENT_ICONS[equipment]).toBe('string');
      });
    });

    it('uses valid MaterialCommunityIcons names', () => {
      // These are known valid icon names
      const validIconNames = [
        'weight-lifter',
        'dumbbell',
        'kettlebell',
        'human-handsup',
        'circle-double',
        'cube-outline',
        'sine-wave',
        'basketball',
        'bike',
        'rowing',
        'ski',
        'view-grid-outline',
        'seat-recline-normal',
        'jump-rope',
      ];

      Object.values(EQUIPMENT_ICONS).forEach(iconName => {
        expect(validIconNames).toContain(iconName);
      });
    });

    it('uses sine-wave for rope (not rope which is invalid)', () => {
      expect(EQUIPMENT_ICONS['rope']).toBe('sine-wave');
    });
  });

  describe('EquipmentType', () => {
    it('allows valid equipment names', () => {
      const validEquipment: EquipmentType = 'barbell';
      expect(validEquipment).toBe('barbell');
    });

    it('allows equipment with spaces', () => {
      const validEquipment: EquipmentType = 'pullup bar';
      expect(validEquipment).toBe('pullup bar');
    });
  });

  describe('Consistency', () => {
    it('EQUIPMENT_COUNT matches EQUIPMENT_LIST length', () => {
      expect(EQUIPMENT_COUNT).toBe(EQUIPMENT_LIST.length);
    });

    it('all equipment names are lowercase', () => {
      EQUIPMENT_LIST.forEach(equipment => {
        expect(equipment).toBe(equipment.toLowerCase());
      });
    });

    it('no duplicate equipment', () => {
      const uniqueEquipment = new Set(EQUIPMENT_LIST);
      expect(uniqueEquipment.size).toBe(EQUIPMENT_LIST.length);
    });
  });
});

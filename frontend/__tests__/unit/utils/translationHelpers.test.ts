import { translateMaterial, translateBodyPart } from '../../../src/utils/translationHelpers';

describe('translationHelpers', () => {
  // Create fresh mock for each test
  const createMockT = () => jest.fn().mockImplementation((key: string) => `translated:${key}`);

  describe('translateMaterial', () => {
    it('should translate barbell', () => {
      const mockT = createMockT();
      const result = translateMaterial('barbell', mockT);
      expect(mockT).toHaveBeenCalledWith('materials.barbell');
      expect(result).toBe('translated:materials.barbell');
    });

    it('should translate dumbbell', () => {
      const mockT = createMockT();
      const result = translateMaterial('dumbbell', mockT);
      expect(mockT).toHaveBeenCalledWith('materials.dumbbell');
      expect(result).toBe('translated:materials.dumbbell');
    });

    it('should translate kettlebell', () => {
      const mockT = createMockT();
      const result = translateMaterial('kettlebell', mockT);
      expect(mockT).toHaveBeenCalledWith('materials.kettlebell');
      expect(result).toBe('translated:materials.kettlebell');
    });

    it('should translate pullup bar (with space)', () => {
      const mockT = createMockT();
      const result = translateMaterial('pullup bar', mockT);
      expect(mockT).toHaveBeenCalledWith('materials.pullupBar');
      expect(result).toBe('translated:materials.pullupBar');
    });

    it('should translate pull-up bar (with hyphen)', () => {
      const mockT = createMockT();
      const result = translateMaterial('pull-up bar', mockT);
      expect(mockT).toHaveBeenCalledWith('materials.pullupBar');
      expect(result).toBe('translated:materials.pullupBar');
    });

    it('should translate rings', () => {
      const mockT = createMockT();
      const result = translateMaterial('rings', mockT);
      expect(mockT).toHaveBeenCalledWith('materials.rings');
      expect(result).toBe('translated:materials.rings');
    });

    it('should translate box', () => {
      const mockT = createMockT();
      const result = translateMaterial('box', mockT);
      expect(mockT).toHaveBeenCalledWith('materials.box');
      expect(result).toBe('translated:materials.box');
    });

    it('should translate rope', () => {
      const mockT = createMockT();
      const result = translateMaterial('rope', mockT);
      expect(mockT).toHaveBeenCalledWith('materials.rope');
      expect(result).toBe('translated:materials.rope');
    });

    it('should translate medicine ball', () => {
      const mockT = createMockT();
      const result = translateMaterial('medicine ball', mockT);
      expect(mockT).toHaveBeenCalledWith('materials.medicineBall');
      expect(result).toBe('translated:materials.medicineBall');
    });

    it('should translate bodyweight', () => {
      const mockT = createMockT();
      const result = translateMaterial('bodyweight', mockT);
      expect(mockT).toHaveBeenCalledWith('materials.none');
      expect(result).toBe('translated:materials.none');
    });

    it('should translate bike', () => {
      const mockT = createMockT();
      const result = translateMaterial('bike', mockT);
      expect(mockT).toHaveBeenCalledWith('materials.bike');
      expect(result).toBe('translated:materials.bike');
    });

    it('should translate rower', () => {
      const mockT = createMockT();
      const result = translateMaterial('rower', mockT);
      expect(mockT).toHaveBeenCalledWith('materials.rower');
      expect(result).toBe('translated:materials.rower');
    });

    it('should translate ski erg', () => {
      const mockT = createMockT();
      const result = translateMaterial('ski erg', mockT);
      expect(mockT).toHaveBeenCalledWith('materials.skiErg');
      expect(result).toBe('translated:materials.skiErg');
    });

    it('should translate rig', () => {
      const mockT = createMockT();
      const result = translateMaterial('rig', mockT);
      expect(mockT).toHaveBeenCalledWith('materials.rig');
      expect(result).toBe('translated:materials.rig');
    });

    it('should translate ghd', () => {
      const mockT = createMockT();
      const result = translateMaterial('ghd', mockT);
      expect(mockT).toHaveBeenCalledWith('materials.ghd');
      expect(result).toBe('translated:materials.ghd');
    });

    it('should translate jump rope', () => {
      const mockT = createMockT();
      const result = translateMaterial('jump rope', mockT);
      expect(mockT).toHaveBeenCalledWith('materials.jumpRope');
      expect(result).toBe('translated:materials.jumpRope');
    });

    it('should be case insensitive', () => {
      const mockT = createMockT();
      const result = translateMaterial('BARBELL', mockT);
      expect(mockT).toHaveBeenCalledWith('materials.barbell');
      expect(result).toBe('translated:materials.barbell');
    });

    it('should fallback to capitalized name for unknown materials', () => {
      const mockT = createMockT();
      const result = translateMaterial('unknown equipment', mockT);
      expect(mockT).not.toHaveBeenCalled();
      expect(result).toBe('Unknown equipment');
    });

    it('should capitalize first letter for fallback', () => {
      const mockT = createMockT();
      const result = translateMaterial('something', mockT);
      expect(result).toBe('Something');
    });
  });

  describe('translateBodyPart', () => {
    it('should translate shoulders', () => {
      const mockT = createMockT();
      const result = translateBodyPart('shoulders', mockT);
      expect(mockT).toHaveBeenCalledWith('bodyParts.shoulders');
      expect(result).toBe('translated:bodyParts.shoulders');
    });

    it('should translate shoulder (singular)', () => {
      const mockT = createMockT();
      const result = translateBodyPart('shoulder', mockT);
      expect(mockT).toHaveBeenCalledWith('bodyParts.shoulders');
      expect(result).toBe('translated:bodyParts.shoulders');
    });

    it('should translate back', () => {
      const mockT = createMockT();
      const result = translateBodyPart('back', mockT);
      expect(mockT).toHaveBeenCalledWith('bodyParts.back');
      expect(result).toBe('translated:bodyParts.back');
    });

    it('should translate chest', () => {
      const mockT = createMockT();
      const result = translateBodyPart('chest', mockT);
      expect(mockT).toHaveBeenCalledWith('bodyParts.chest');
      expect(result).toBe('translated:bodyParts.chest');
    });

    it('should translate arms', () => {
      const mockT = createMockT();
      const result = translateBodyPart('arms', mockT);
      expect(mockT).toHaveBeenCalledWith('bodyParts.arms');
      expect(result).toBe('translated:bodyParts.arms');
    });

    it('should translate arm (singular)', () => {
      const mockT = createMockT();
      const result = translateBodyPart('arm', mockT);
      expect(mockT).toHaveBeenCalledWith('bodyParts.arms');
      expect(result).toBe('translated:bodyParts.arms');
    });

    it('should translate legs', () => {
      const mockT = createMockT();
      const result = translateBodyPart('legs', mockT);
      expect(mockT).toHaveBeenCalledWith('bodyParts.legs');
      expect(result).toBe('translated:bodyParts.legs');
    });

    it('should translate leg (singular)', () => {
      const mockT = createMockT();
      const result = translateBodyPart('leg', mockT);
      expect(mockT).toHaveBeenCalledWith('bodyParts.legs');
      expect(result).toBe('translated:bodyParts.legs');
    });

    it('should translate knee to legs', () => {
      const mockT = createMockT();
      const result = translateBodyPart('knee', mockT);
      expect(mockT).toHaveBeenCalledWith('bodyParts.legs');
      expect(result).toBe('translated:bodyParts.legs');
    });

    it('should translate core', () => {
      const mockT = createMockT();
      const result = translateBodyPart('core', mockT);
      expect(mockT).toHaveBeenCalledWith('bodyParts.core');
      expect(result).toBe('translated:bodyParts.core');
    });

    it('should translate lumbar to back', () => {
      const mockT = createMockT();
      const result = translateBodyPart('lumbar', mockT);
      expect(mockT).toHaveBeenCalledWith('bodyParts.back');
      expect(result).toBe('translated:bodyParts.back');
    });

    it('should translate cardio', () => {
      const mockT = createMockT();
      const result = translateBodyPart('cardio', mockT);
      expect(mockT).toHaveBeenCalledWith('bodyParts.cardio');
      expect(result).toBe('translated:bodyParts.cardio');
    });

    it('should be case insensitive', () => {
      const mockT = createMockT();
      const result = translateBodyPart('SHOULDERS', mockT);
      expect(mockT).toHaveBeenCalledWith('bodyParts.shoulders');
      expect(result).toBe('translated:bodyParts.shoulders');
    });

    it('should fallback to capitalized name for unknown body parts', () => {
      const mockT = createMockT();
      const result = translateBodyPart('unknown part', mockT);
      expect(mockT).not.toHaveBeenCalled();
      expect(result).toBe('Unknown part');
    });
  });
});

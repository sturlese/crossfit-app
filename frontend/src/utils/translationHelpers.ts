// Translation helpers for dynamic content

export const translateMaterial = (material: string, t: (key: string) => string): string => {
  const materialMap: Record<string, string> = {
    'barbell': 'materials.barbell',
    'dumbbell': 'materials.dumbbell',
    'kettlebell': 'materials.kettlebell',
    'pullup bar': 'materials.pullupBar',
    'pull-up bar': 'materials.pullupBar',
    'rings': 'materials.rings',
    'box': 'materials.box',
    'rope': 'materials.rope',
    'medicine ball': 'materials.medicineBall',
    'bodyweight': 'materials.none',
    'bike': 'materials.bike',
    'rower': 'materials.rower',
    'ski erg': 'materials.skiErg',
    'rig': 'materials.rig',
    'ghd': 'materials.ghd',
    'jump rope': 'materials.jumpRope',
  };

  const key = materialMap[material.toLowerCase()];
  if (key) {
    return t(key);
  }
  
  // Fallback: capitalize first letter
  return material.charAt(0).toUpperCase() + material.slice(1);
};

export const translateBodyPart = (bodyPart: string, t: (key: string) => string): string => {
  const bodyPartMap: Record<string, string> = {
    'shoulders': 'bodyParts.shoulders',
    'shoulder': 'bodyParts.shoulders',
    'back': 'bodyParts.back',
    'chest': 'bodyParts.chest',
    'arms': 'bodyParts.arms',
    'arm': 'bodyParts.arms',
    'legs': 'bodyParts.legs',
    'leg': 'bodyParts.legs',
    'knee': 'bodyParts.legs',
    'core': 'bodyParts.core',
    'lumbar': 'bodyParts.back',
    'cardio': 'bodyParts.cardio',
  };

  const key = bodyPartMap[bodyPart.toLowerCase()];
  if (key) {
    return t(key);
  }
  
  // Fallback: capitalize first letter
  return bodyPart.charAt(0).toUpperCase() + bodyPart.slice(1);
};
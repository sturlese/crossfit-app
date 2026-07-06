import { useRef, useState, useCallback } from 'react';
import { WarmupStep } from '../types/wod';
import type { BottomSheetModal } from '@gorhom/bottom-sheet';
import { createLogger } from '../services/logging';

const log = createLogger('WarmupSheet');

interface UseWarmupSheetReturn {
  sheetRef: React.RefObject<BottomSheetModal>;
  isOpen: boolean;
  openSheet: () => void;
  closeSheet: () => void;
  handleSheetChanges: (index: number) => void;
  totalDuration: string;
}

export const useWarmupSheet = (warmup: WarmupStep[]): UseWarmupSheetReturn => {
  const sheetRef = useRef<BottomSheetModal>(null);
  const [isOpen, setIsOpen] = useState(false);

  const openSheet = useCallback(() => {
    if (!sheetRef.current) {
      log.error('Sheet ref is null');
      return;
    }

    try {
      sheetRef.current.present();
      setIsOpen(true);
    } catch (error) {
      log.error('Error opening warmup sheet:', error);
    }
  }, []);

  const closeSheet = useCallback(() => {
    sheetRef.current?.dismiss();
    setIsOpen(false);
  }, []);

  const handleSheetChanges = useCallback((index: number) => {
    setIsOpen(index >= 0);
  }, []);

  // Calculate total duration - fixed at 10 min for now as specified
  const totalDuration = '10 min';

  return {
    sheetRef,
    isOpen,
    openSheet,
    closeSheet,
    handleSheetChanges,
    totalDuration,
  };
};
import React, { forwardRef, useCallback, useState } from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { BottomSheetModal, BottomSheetBackdrop, BottomSheetView } from '@gorhom/bottom-sheet';
import type { BottomSheetDefaultBackdropProps } from '@gorhom/bottom-sheet/lib/typescript/components/bottomSheetBackdrop/types';
import { WarmupStep as WarmupStepType } from '../types/wod';
import { WarmupStep } from './WarmupStep';
import { useI18n } from '../contexts/I18nContext';
import { Colors, Spacing, Typography } from './design-system';

interface WarmupSheetProps {
  warmup: WarmupStepType[];
  onClose: () => void;
  onSheetChange: (index: number) => void;
}


export const WarmupSheet = forwardRef<BottomSheetModal, WarmupSheetProps>(
  ({ warmup, onClose, onSheetChange }, ref) => {
    const { t } = useI18n();
    const [openIndex, setOpenIndex] = useState<number | null>(null);
    
    const snapPoints = React.useMemo(() => ['70%'], []);
    

    const renderBackdrop = useCallback(
      (props: BottomSheetDefaultBackdropProps) => (
        <BottomSheetBackdrop
          {...props}
          disappearsOnIndex={-1}
          appearsOnIndex={0}
          opacity={0.5}
        />
      ),
      []
    );

    const handleSheetChanges = useCallback((index: number) => {
      onSheetChange(index);
      if (index === -1) {
        onClose();
      }
    }, [onClose, onSheetChange]);

    // Separate general and specific warmup steps
    const generalSteps = warmup.filter(step => step.type === 'general');
    const specificSteps = warmup.filter(step => step.type === 'specific');
    
    // Create combined list with section markers
    const combinedSteps: Array<WarmupStepType & { 
      isFirstGeneral?: boolean; 
      isFirstSpecific?: boolean; 
      globalIndex: number;
    }> = [
      ...generalSteps.map((step, index) => ({ 
        ...step, 
        isFirstGeneral: index === 0,
        globalIndex: index
      })),
      ...specificSteps.map((step, index) => ({ 
        ...step, 
        isFirstSpecific: index === 0,
        globalIndex: generalSteps.length + index
      })),
    ];

    const renderItem = ({ item, index }: { 
      item: WarmupStepType & { 
        isFirstGeneral?: boolean; 
        isFirstSpecific?: boolean;
        globalIndex: number;
      }, 
      index: number 
    }) => {
      const showGeneralTitle = item.isFirstGeneral;
      const showSpecificTitle = item.isFirstSpecific;

      return (
        <View>
          {showGeneralTitle && (
            <Text style={styles.sectionTitle}>
              {t('workout.warmup.general')} · 3 min
            </Text>
          )}
          {showSpecificTitle && (
            <Text style={styles.sectionTitle}>
              {t('workout.warmup.specific')} · 7 min
            </Text>
          )}
          <WarmupStep
            step={item}
            index={item.globalIndex}
            isOpen={openIndex === item.globalIndex}
            onPress={() => setOpenIndex(openIndex === item.globalIndex ? null : item.globalIndex)}
          />
        </View>
      );
    };

    const keyExtractor = (item: WarmupStepType & { globalIndex: number }, index: number) => 
      `${item.name}-${item.globalIndex}`;

    return (
      <BottomSheetModal
        ref={ref}
        snapPoints={snapPoints}
        onChange={handleSheetChanges}
        backdropComponent={renderBackdrop}
        handleIndicatorStyle={styles.handle}
        backgroundStyle={styles.background}
        enableDismissOnClose={true}
        enablePanDownToClose={true}
      >
        <BottomSheetView style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>{t('workout.warmup')} · 10 min</Text>
          </View>
          
          <FlatList
            data={combinedSteps}
            renderItem={renderItem}
            keyExtractor={keyExtractor}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
          />
        </BottomSheetView>
      </BottomSheetModal>
    );
  }
);

WarmupSheet.displayName = 'WarmupSheet';

const styles = StyleSheet.create({
  background: {
    backgroundColor: Colors.background.elevated,
  },
  handle: {
    backgroundColor: Colors.text.muted,
    width: 32,
    height: 4,
    borderRadius: 2,
  },
  container: {
    flex: 1,
    paddingHorizontal: Spacing.md,
  },
  header: {
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.state.border,
    marginBottom: Spacing.sm,
  },
  title: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.bold,
    color: Colors.primary.main,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  listContent: {
    paddingBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.semibold,
    color: Colors.text.tertiary,
    textTransform: 'uppercase',
    marginTop: Spacing.md,
    marginBottom: Spacing.xs,
    letterSpacing: 0.5,
    paddingHorizontal: Spacing.xs,
  },
});
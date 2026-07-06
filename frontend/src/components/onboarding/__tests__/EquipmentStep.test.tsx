import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { EquipmentStep, ALL_EQUIPMENT } from '../EquipmentStep';

// Mock @expo/vector-icons
jest.mock('@expo/vector-icons/MaterialCommunityIcons', () => {
  const React = require('react');
  const MockIcon = (props: any) => React.createElement('Text', { testID: 'icon-material' }, props.name || '');
  MockIcon.displayName = 'MaterialCommunityIcons';
  return MockIcon;
});

// Mock react-i18next
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        'onboarding.equipment.title': 'What equipment do you have access to?',
        'onboarding.equipment.subtitle': "We'll only include exercises you can do",
        'onboarding.equipment.selectAll': 'Select all',
        'onboarding.equipment.deselectAll': 'Clear all',
        'onboarding.equipment.infoText': 'You can change this anytime in settings.',
        'materials.barbell': 'Barbell',
        'materials.dumbbell': 'Dumbbell',
        'materials.kettlebell': 'Kettlebell',
        'materials.pullupBar': 'Pull-up Bar',
        'materials.rings': 'Rings',
        'materials.box': 'Box',
        'materials.rope': 'Rope',
        'materials.medicineBall': 'Medicine Ball',
        'materials.bike': 'Bike',
        'materials.rower': 'Rower',
        'materials.skiErg': 'Ski Erg',
        'materials.rig': 'Rig',
        'materials.ghd': 'GHD',
        'materials.jumpRope': 'Jump Rope',
      };
      return translations[key] || key;
    },
  }),
}));

// Helper to convert equipment name to testID format
const getTestId = (equipment: string) => `equipment-${equipment.replace(/\s+/g, '-')}`;

describe('EquipmentStep', () => {
  const mockOnToggleEquipment = jest.fn();
  const mockOnSelectAll = jest.fn();
  const mockOnDeselectAll = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders title correctly', () => {
    const { getByText } = render(
      <EquipmentStep
        selectedEquipment={[...ALL_EQUIPMENT]}
        onToggleEquipment={mockOnToggleEquipment}
        onSelectAll={mockOnSelectAll}
        onDeselectAll={mockOnDeselectAll}
      />
    );
    expect(getByText('What equipment do you have access to?')).toBeTruthy();
  });

  it('renders subtitle correctly', () => {
    const { getByText } = render(
      <EquipmentStep
        selectedEquipment={[...ALL_EQUIPMENT]}
        onToggleEquipment={mockOnToggleEquipment}
        onSelectAll={mockOnSelectAll}
        onDeselectAll={mockOnDeselectAll}
      />
    );
    expect(getByText("We'll only include exercises you can do")).toBeTruthy();
  });

  it('renders with testID', () => {
    const { getByTestId } = render(
      <EquipmentStep
        selectedEquipment={[...ALL_EQUIPMENT]}
        onToggleEquipment={mockOnToggleEquipment}
        onSelectAll={mockOnSelectAll}
        onDeselectAll={mockOnDeselectAll}
        testID="equipment-step"
      />
    );
    expect(getByTestId('equipment-step')).toBeTruthy();
  });

  it('renders all equipment chips', () => {
    const { getByTestId } = render(
      <EquipmentStep
        selectedEquipment={[...ALL_EQUIPMENT]}
        onToggleEquipment={mockOnToggleEquipment}
        onSelectAll={mockOnSelectAll}
        onDeselectAll={mockOnDeselectAll}
      />
    );

    ALL_EQUIPMENT.forEach(equipment => {
      expect(getByTestId(getTestId(equipment))).toBeTruthy();
    });
  });

  it('renders select all and deselect all buttons', () => {
    const { getByTestId } = render(
      <EquipmentStep
        selectedEquipment={[...ALL_EQUIPMENT]}
        onToggleEquipment={mockOnToggleEquipment}
        onSelectAll={mockOnSelectAll}
        onDeselectAll={mockOnDeselectAll}
      />
    );

    expect(getByTestId('select-all-equipment')).toBeTruthy();
    expect(getByTestId('deselect-all-equipment')).toBeTruthy();
  });

  it('calls onToggleEquipment when equipment chip is pressed', () => {
    const { getByTestId } = render(
      <EquipmentStep
        selectedEquipment={[...ALL_EQUIPMENT]}
        onToggleEquipment={mockOnToggleEquipment}
        onSelectAll={mockOnSelectAll}
        onDeselectAll={mockOnDeselectAll}
      />
    );

    const barbellChip = getByTestId('equipment-barbell');
    fireEvent.press(barbellChip);

    expect(mockOnToggleEquipment).toHaveBeenCalledWith('barbell');
  });

  it('calls onSelectAll when select all button is pressed', () => {
    const { getByTestId } = render(
      <EquipmentStep
        selectedEquipment={[]}
        onToggleEquipment={mockOnToggleEquipment}
        onSelectAll={mockOnSelectAll}
        onDeselectAll={mockOnDeselectAll}
      />
    );

    const selectAllButton = getByTestId('select-all-equipment');
    fireEvent.press(selectAllButton);

    expect(mockOnSelectAll).toHaveBeenCalled();
  });

  it('calls onDeselectAll when deselect all button is pressed', () => {
    const { getByTestId } = render(
      <EquipmentStep
        selectedEquipment={[...ALL_EQUIPMENT]}
        onToggleEquipment={mockOnToggleEquipment}
        onSelectAll={mockOnSelectAll}
        onDeselectAll={mockOnDeselectAll}
      />
    );

    const deselectAllButton = getByTestId('deselect-all-equipment');
    fireEvent.press(deselectAllButton);

    expect(mockOnDeselectAll).toHaveBeenCalled();
  });

  it('shows equipment as selected when in selectedEquipment array', () => {
    const { getByTestId } = render(
      <EquipmentStep
        selectedEquipment={['barbell', 'dumbbell']}
        onToggleEquipment={mockOnToggleEquipment}
        onSelectAll={mockOnSelectAll}
        onDeselectAll={mockOnDeselectAll}
      />
    );

    const barbellChip = getByTestId('equipment-barbell');
    const dumbbellChip = getByTestId('equipment-dumbbell');
    const kettlebellChip = getByTestId('equipment-kettlebell');

    expect(barbellChip.props.accessibilityState.checked).toBe(true);
    expect(dumbbellChip.props.accessibilityState.checked).toBe(true);
    expect(kettlebellChip.props.accessibilityState.checked).toBe(false);
  });

  it('disables select all button when all equipment is selected', () => {
    const { getByTestId } = render(
      <EquipmentStep
        selectedEquipment={[...ALL_EQUIPMENT]}
        onToggleEquipment={mockOnToggleEquipment}
        onSelectAll={mockOnSelectAll}
        onDeselectAll={mockOnDeselectAll}
      />
    );

    const selectAllButton = getByTestId('select-all-equipment');
    expect(selectAllButton.props.accessibilityState?.disabled).toBe(true);
  });

  it('disables deselect all button when no equipment is selected', () => {
    const { getByTestId } = render(
      <EquipmentStep
        selectedEquipment={[]}
        onToggleEquipment={mockOnToggleEquipment}
        onSelectAll={mockOnSelectAll}
        onDeselectAll={mockOnDeselectAll}
      />
    );

    const deselectAllButton = getByTestId('deselect-all-equipment');
    expect(deselectAllButton.props.accessibilityState?.disabled).toBe(true);
  });

  it('renders info text', () => {
    const { getByText } = render(
      <EquipmentStep
        selectedEquipment={[...ALL_EQUIPMENT]}
        onToggleEquipment={mockOnToggleEquipment}
        onSelectAll={mockOnSelectAll}
        onDeselectAll={mockOnDeselectAll}
      />
    );

    expect(getByText('You can change this anytime in settings.')).toBeTruthy();
  });

  it('has correct accessibility role on equipment chips', () => {
    const { getByTestId } = render(
      <EquipmentStep
        selectedEquipment={[...ALL_EQUIPMENT]}
        onToggleEquipment={mockOnToggleEquipment}
        onSelectAll={mockOnSelectAll}
        onDeselectAll={mockOnDeselectAll}
      />
    );

    const barbellChip = getByTestId('equipment-barbell');
    expect(barbellChip.props.accessibilityRole).toBe('checkbox');
  });

  it('renders without crashing when no testID provided', () => {
    const { getByText } = render(
      <EquipmentStep
        selectedEquipment={[...ALL_EQUIPMENT]}
        onToggleEquipment={mockOnToggleEquipment}
        onSelectAll={mockOnSelectAll}
        onDeselectAll={mockOnDeselectAll}
      />
    );
    expect(getByText('What equipment do you have access to?')).toBeTruthy();
  });

  it('handles equipment with spaces in names correctly', () => {
    const { getByTestId } = render(
      <EquipmentStep
        selectedEquipment={['pullup bar', 'medicine ball', 'ski erg', 'jump rope']}
        onToggleEquipment={mockOnToggleEquipment}
        onSelectAll={mockOnSelectAll}
        onDeselectAll={mockOnDeselectAll}
      />
    );

    // Equipment with spaces should have hyphenated testIDs
    expect(getByTestId('equipment-pullup-bar')).toBeTruthy();
    expect(getByTestId('equipment-medicine-ball')).toBeTruthy();
    expect(getByTestId('equipment-ski-erg')).toBeTruthy();
    expect(getByTestId('equipment-jump-rope')).toBeTruthy();

    // Verify they're marked as selected
    const pullupBarChip = getByTestId('equipment-pullup-bar');
    expect(pullupBarChip.props.accessibilityState.checked).toBe(true);
  });

  it('calls onToggleEquipment with correct equipment name including spaces', () => {
    const { getByTestId } = render(
      <EquipmentStep
        selectedEquipment={[]}
        onToggleEquipment={mockOnToggleEquipment}
        onSelectAll={mockOnSelectAll}
        onDeselectAll={mockOnDeselectAll}
      />
    );

    fireEvent.press(getByTestId('equipment-pullup-bar'));
    expect(mockOnToggleEquipment).toHaveBeenCalledWith('pullup bar');

    fireEvent.press(getByTestId('equipment-medicine-ball'));
    expect(mockOnToggleEquipment).toHaveBeenCalledWith('medicine ball');
  });
});

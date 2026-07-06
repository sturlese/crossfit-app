import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { UnitsStep } from '../UnitsStep';

// Mock react-i18next
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        'onboarding.units.title': 'Choose your preferred units',
        'onboarding.units.subtitle': "We'll display all weights and distances in these units",
        'onboarding.units.weightLabel': 'Weight',
        'onboarding.units.distanceLabel': 'Distance',
        'onboarding.units.kg': 'kg',
        'onboarding.units.lbs': 'lbs',
        'onboarding.units.km': 'km',
        'onboarding.units.miles': 'mi',
      };
      return translations[key] || key;
    },
  }),
}));

describe('UnitsStep', () => {
  const mockOnSelectWeight = jest.fn();
  const mockOnSelectDistance = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders title correctly', () => {
    const { getByText } = render(
      <UnitsStep
        selectedWeight={null}
        selectedDistance={null}
        onSelectWeight={mockOnSelectWeight}
        onSelectDistance={mockOnSelectDistance}
      />
    );
    expect(getByText('Choose your preferred units')).toBeTruthy();
  });

  it('renders subtitle correctly', () => {
    const { getByText } = render(
      <UnitsStep
        selectedWeight={null}
        selectedDistance={null}
        onSelectWeight={mockOnSelectWeight}
        onSelectDistance={mockOnSelectDistance}
      />
    );
    expect(getByText("We'll display all weights and distances in these units")).toBeTruthy();
  });

  it('renders weight and distance labels', () => {
    const { getByText } = render(
      <UnitsStep
        selectedWeight={null}
        selectedDistance={null}
        onSelectWeight={mockOnSelectWeight}
        onSelectDistance={mockOnSelectDistance}
      />
    );

    expect(getByText('Weight')).toBeTruthy();
    expect(getByText('Distance')).toBeTruthy();
  });

  it('renders all unit options', () => {
    const { getAllByText } = render(
      <UnitsStep
        selectedWeight={null}
        selectedDistance={null}
        onSelectWeight={mockOnSelectWeight}
        onSelectDistance={mockOnSelectDistance}
      />
    );

    // Weight options
    expect(getAllByText('kg').length).toBeGreaterThanOrEqual(1);
    expect(getAllByText('lbs').length).toBeGreaterThanOrEqual(1);

    // Distance options
    expect(getAllByText('km').length).toBeGreaterThanOrEqual(1);
    expect(getAllByText('mi').length).toBeGreaterThanOrEqual(1);
  });

  it('renders with testID', () => {
    const { getByTestId } = render(
      <UnitsStep
        selectedWeight={null}
        selectedDistance={null}
        onSelectWeight={mockOnSelectWeight}
        onSelectDistance={mockOnSelectDistance}
        testID="units-step"
      />
    );
    expect(getByTestId('units-step')).toBeTruthy();
  });

  it('calls onSelectWeight with kg when kg option is pressed', () => {
    const { getByTestId } = render(
      <UnitsStep
        selectedWeight={null}
        selectedDistance={null}
        onSelectWeight={mockOnSelectWeight}
        onSelectDistance={mockOnSelectDistance}
        testID="units-step"
      />
    );

    const kgOption = getByTestId('weight-kg');
    fireEvent.press(kgOption);

    expect(mockOnSelectWeight).toHaveBeenCalledWith('kg');
  });

  it('calls onSelectWeight with lbs when lbs option is pressed', () => {
    const { getByTestId } = render(
      <UnitsStep
        selectedWeight={null}
        selectedDistance={null}
        onSelectWeight={mockOnSelectWeight}
        onSelectDistance={mockOnSelectDistance}
        testID="units-step"
      />
    );

    const lbsOption = getByTestId('weight-lbs');
    fireEvent.press(lbsOption);

    expect(mockOnSelectWeight).toHaveBeenCalledWith('lbs');
  });

  it('calls onSelectDistance with km when km option is pressed', () => {
    const { getByTestId } = render(
      <UnitsStep
        selectedWeight={null}
        selectedDistance={null}
        onSelectWeight={mockOnSelectWeight}
        onSelectDistance={mockOnSelectDistance}
        testID="units-step"
      />
    );

    const kmOption = getByTestId('distance-km');
    fireEvent.press(kmOption);

    expect(mockOnSelectDistance).toHaveBeenCalledWith('km');
  });

  it('calls onSelectDistance with miles when miles option is pressed', () => {
    const { getByTestId } = render(
      <UnitsStep
        selectedWeight={null}
        selectedDistance={null}
        onSelectWeight={mockOnSelectWeight}
        onSelectDistance={mockOnSelectDistance}
        testID="units-step"
      />
    );

    const milesOption = getByTestId('distance-miles');
    fireEvent.press(milesOption);

    expect(mockOnSelectDistance).toHaveBeenCalledWith('miles');
  });

  it('shows kg option as selected when selectedWeight is kg', () => {
    const { getByTestId } = render(
      <UnitsStep
        selectedWeight="kg"
        selectedDistance={null}
        onSelectWeight={mockOnSelectWeight}
        onSelectDistance={mockOnSelectDistance}
        testID="units-step"
      />
    );

    const kgOption = getByTestId('weight-kg');
    expect(kgOption.props.accessibilityState.selected).toBe(true);
  });

  it('shows lbs option as selected when selectedWeight is lbs', () => {
    const { getByTestId } = render(
      <UnitsStep
        selectedWeight="lbs"
        selectedDistance={null}
        onSelectWeight={mockOnSelectWeight}
        onSelectDistance={mockOnSelectDistance}
        testID="units-step"
      />
    );

    const lbsOption = getByTestId('weight-lbs');
    expect(lbsOption.props.accessibilityState.selected).toBe(true);
  });

  it('shows km option as selected when selectedDistance is km', () => {
    const { getByTestId } = render(
      <UnitsStep
        selectedWeight={null}
        selectedDistance="km"
        onSelectWeight={mockOnSelectWeight}
        onSelectDistance={mockOnSelectDistance}
        testID="units-step"
      />
    );

    const kmOption = getByTestId('distance-km');
    expect(kmOption.props.accessibilityState.selected).toBe(true);
  });

  it('shows miles option as selected when selectedDistance is miles', () => {
    const { getByTestId } = render(
      <UnitsStep
        selectedWeight={null}
        selectedDistance="miles"
        onSelectWeight={mockOnSelectWeight}
        onSelectDistance={mockOnSelectDistance}
        testID="units-step"
      />
    );

    const milesOption = getByTestId('distance-miles');
    expect(milesOption.props.accessibilityState.selected).toBe(true);
  });

  it('shows both selections when both are provided', () => {
    const { getByTestId } = render(
      <UnitsStep
        selectedWeight="lbs"
        selectedDistance="miles"
        onSelectWeight={mockOnSelectWeight}
        onSelectDistance={mockOnSelectDistance}
        testID="units-step"
      />
    );

    const lbsOption = getByTestId('weight-lbs');
    const milesOption = getByTestId('distance-miles');

    expect(lbsOption.props.accessibilityState.selected).toBe(true);
    expect(milesOption.props.accessibilityState.selected).toBe(true);
  });

  it('renders without crashing when no testID provided', () => {
    const { getByText } = render(
      <UnitsStep
        selectedWeight={null}
        selectedDistance={null}
        onSelectWeight={mockOnSelectWeight}
        onSelectDistance={mockOnSelectDistance}
      />
    );
    expect(getByText('Choose your preferred units')).toBeTruthy();
  });
});

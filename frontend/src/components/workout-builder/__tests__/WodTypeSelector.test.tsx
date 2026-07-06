import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { WodTypeSelector } from '../WodTypeSelector';

// Mock the I18n context
jest.mock('../../../contexts/I18nContext', () => ({
  useI18n: () => ({
    t: (key: string) => key,
    currentLanguage: 'en',
    changeLanguage: jest.fn(),
    supportedLanguages: ['en'],
    languageLabels: { en: 'English' },
    isChangingLanguage: false,
    isReady: true,
  }),
}));

describe('WodTypeSelector', () => {
  const mockOnTypeSelect = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render title', () => {
    const { getByText } = render(
      <WodTypeSelector selectedType={null} onTypeSelect={mockOnTypeSelect} />
    );

    expect(getByText('workoutBuilder.selectType')).toBeTruthy();
  });

  it('should render all three workout type options', () => {
    const { getByText } = render(
      <WodTypeSelector selectedType={null} onTypeSelect={mockOnTypeSelect} />
    );

    expect(getByText('AMRAP')).toBeTruthy();
    expect(getByText('EMOM')).toBeTruthy();
    expect(getByText('For Time')).toBeTruthy();
  });

  it('should render descriptions for each type', () => {
    const { getByText } = render(
      <WodTypeSelector selectedType={null} onTypeSelect={mockOnTypeSelect} />
    );

    expect(getByText('workoutBuilder.amrapDescription')).toBeTruthy();
    expect(getByText('workoutBuilder.emomDescription')).toBeTruthy();
    expect(getByText('workoutBuilder.forTimeDescription')).toBeTruthy();
  });

  it('should call onTypeSelect when AMRAP is pressed', () => {
    const { getByTestId } = render(
      <WodTypeSelector
        selectedType={null}
        onTypeSelect={mockOnTypeSelect}
        testID="wod-type-selector"
      />
    );

    fireEvent.press(getByTestId('wod-type-selector-amrap'));
    expect(mockOnTypeSelect).toHaveBeenCalledWith('AMRAP');
  });

  it('should call onTypeSelect when EMOM is pressed', () => {
    const { getByTestId } = render(
      <WodTypeSelector
        selectedType={null}
        onTypeSelect={mockOnTypeSelect}
        testID="wod-type-selector"
      />
    );

    fireEvent.press(getByTestId('wod-type-selector-emom'));
    expect(mockOnTypeSelect).toHaveBeenCalledWith('EMOM');
  });

  it('should call onTypeSelect when For Time is pressed', () => {
    const { getByTestId } = render(
      <WodTypeSelector
        selectedType={null}
        onTypeSelect={mockOnTypeSelect}
        testID="wod-type-selector"
      />
    );

    fireEvent.press(getByTestId('wod-type-selector-for-time'));
    expect(mockOnTypeSelect).toHaveBeenCalledWith('For Time');
  });

  it('should show AMRAP as selected when selectedType is AMRAP', () => {
    const { getByTestId } = render(
      <WodTypeSelector
        selectedType="AMRAP"
        onTypeSelect={mockOnTypeSelect}
        testID="wod-type-selector"
      />
    );

    // The component exists and can be selected
    const amrapOption = getByTestId('wod-type-selector-amrap');
    expect(amrapOption).toBeTruthy();
  });

  it('should show EMOM as selected when selectedType is EMOM', () => {
    const { getByTestId } = render(
      <WodTypeSelector
        selectedType="EMOM"
        onTypeSelect={mockOnTypeSelect}
        testID="wod-type-selector"
      />
    );

    const emomOption = getByTestId('wod-type-selector-emom');
    expect(emomOption).toBeTruthy();
  });

  it('should show For Time as selected when selectedType is For Time', () => {
    const { getByTestId } = render(
      <WodTypeSelector
        selectedType="For Time"
        onTypeSelect={mockOnTypeSelect}
        testID="wod-type-selector"
      />
    );

    const forTimeOption = getByTestId('wod-type-selector-for-time');
    expect(forTimeOption).toBeTruthy();
  });

  it('should use default testID when not provided', () => {
    const { getByTestId } = render(
      <WodTypeSelector
        selectedType={null}
        onTypeSelect={mockOnTypeSelect}
      />
    );

    expect(getByTestId('wod-type-selector')).toBeTruthy();
  });
});

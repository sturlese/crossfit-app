import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { ExerciseCategoryTabs } from '../ExerciseCategoryTabs';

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

describe('ExerciseCategoryTabs', () => {
  const mockOnCategorySelect = jest.fn();
  const defaultCategoryCounts = {
    weightlifting: 15,
    gymnastics: 10,
    monostructural: 8,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render all categories tab', () => {
    const { getByText } = render(
      <ExerciseCategoryTabs
        selectedCategory={null}
        onCategorySelect={mockOnCategorySelect}
        categoryCounts={defaultCategoryCounts}
      />
    );

    expect(getByText('exerciseSelector.allCategories')).toBeTruthy();
  });

  it('should render category tabs with counts', () => {
    const { getByText } = render(
      <ExerciseCategoryTabs
        selectedCategory={null}
        onCategorySelect={mockOnCategorySelect}
        categoryCounts={defaultCategoryCounts}
      />
    );

    expect(getByText('15')).toBeTruthy();
    expect(getByText('10')).toBeTruthy();
    expect(getByText('8')).toBeTruthy();
  });

  it('should show total count in All tab', () => {
    const { getByText } = render(
      <ExerciseCategoryTabs
        selectedCategory={null}
        onCategorySelect={mockOnCategorySelect}
        categoryCounts={defaultCategoryCounts}
      />
    );

    // Total should be 33 (15 + 10 + 8)
    expect(getByText('33')).toBeTruthy();
  });

  it('should call onCategorySelect when All tab is pressed', () => {
    const { getByTestId } = render(
      <ExerciseCategoryTabs
        selectedCategory="weightlifting"
        onCategorySelect={mockOnCategorySelect}
        categoryCounts={defaultCategoryCounts}
        testID="category-tabs"
      />
    );

    fireEvent.press(getByTestId('category-tabs-all'));
    expect(mockOnCategorySelect).toHaveBeenCalledWith(null);
  });

  it('should call onCategorySelect when weightlifting tab is pressed', () => {
    const { getByTestId } = render(
      <ExerciseCategoryTabs
        selectedCategory={null}
        onCategorySelect={mockOnCategorySelect}
        categoryCounts={defaultCategoryCounts}
        testID="category-tabs"
      />
    );

    fireEvent.press(getByTestId('category-tabs-weightlifting'));
    expect(mockOnCategorySelect).toHaveBeenCalledWith('weightlifting');
  });

  it('should call onCategorySelect when gymnastics tab is pressed', () => {
    const { getByTestId } = render(
      <ExerciseCategoryTabs
        selectedCategory={null}
        onCategorySelect={mockOnCategorySelect}
        categoryCounts={defaultCategoryCounts}
        testID="category-tabs"
      />
    );

    fireEvent.press(getByTestId('category-tabs-gymnastics'));
    expect(mockOnCategorySelect).toHaveBeenCalledWith('gymnastics');
  });

  it('should call onCategorySelect when monostructural tab is pressed', () => {
    const { getByTestId } = render(
      <ExerciseCategoryTabs
        selectedCategory={null}
        onCategorySelect={mockOnCategorySelect}
        categoryCounts={defaultCategoryCounts}
        testID="category-tabs"
      />
    );

    fireEvent.press(getByTestId('category-tabs-monostructural'));
    expect(mockOnCategorySelect).toHaveBeenCalledWith('monostructural');
  });

  it('should use default testID when not provided', () => {
    const { getByTestId } = render(
      <ExerciseCategoryTabs
        selectedCategory={null}
        onCategorySelect={mockOnCategorySelect}
        categoryCounts={defaultCategoryCounts}
      />
    );

    expect(getByTestId('exercise-category-tabs')).toBeTruthy();
  });
});

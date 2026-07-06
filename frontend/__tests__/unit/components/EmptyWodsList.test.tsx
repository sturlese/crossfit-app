import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { EmptyWodsList } from '../../../src/components/EmptyWodsList';

// Mock the I18n context
jest.mock('../../../src/contexts/I18nContext', () => ({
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

describe('EmptyWodsList', () => {
  it('should render empty state message', () => {
    const { getByText } = render(
      <EmptyWodsList onCreatePress={() => {}} />
    );

    expect(getByText('myWods.emptyTitle')).toBeTruthy();
    expect(getByText('myWods.emptyDescription')).toBeTruthy();
  });

  it('should render create button', () => {
    const { getByText } = render(
      <EmptyWodsList onCreatePress={() => {}} />
    );

    expect(getByText('myWods.createFirst')).toBeTruthy();
  });

  it('should call onCreatePress when button is pressed', () => {
    const mockOnCreatePress = jest.fn();
    const { getByText } = render(
      <EmptyWodsList onCreatePress={mockOnCreatePress} />
    );

    const createButton = getByText('myWods.createFirst');
    fireEvent.press(createButton);

    expect(mockOnCreatePress).toHaveBeenCalledTimes(1);
  });
});

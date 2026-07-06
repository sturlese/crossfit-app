import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { WodConfigStep } from '../WodConfigStep';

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

describe('WodConfigStep', () => {
  const defaultProps = {
    wodType: 'AMRAP' as const,
    timeCap: 12,
    rounds: null,
    onTimeCapChange: jest.fn(),
    onRoundsChange: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('AMRAP mode', () => {
    it('should render time configuration for AMRAP', () => {
      const { getByText } = render(<WodConfigStep {...defaultProps} />);

      expect(getByText('AMRAP')).toBeTruthy();
      expect(getByText('workoutBuilder.configTime')).toBeTruthy();
      expect(getByText('workoutBuilder.minutes')).toBeTruthy();
    });

    it('should display current time cap value', () => {
      const { getAllByText } = render(<WodConfigStep {...defaultProps} timeCap={15} />);

      // 15 appears in both the main display and quick options
      expect(getAllByText('15').length).toBeGreaterThan(0);
    });

    it('should call onTimeCapChange when increment is pressed', () => {
      const onTimeCapChange = jest.fn();
      const { getByTestId } = render(
        <WodConfigStep
          {...defaultProps}
          timeCap={12}
          onTimeCapChange={onTimeCapChange}
          testID="wod-config"
        />
      );

      fireEvent.press(getByTestId('wod-config-increment'));
      expect(onTimeCapChange).toHaveBeenCalledWith(13);
    });

    it('should call onTimeCapChange when decrement is pressed', () => {
      const onTimeCapChange = jest.fn();
      const { getByTestId } = render(
        <WodConfigStep
          {...defaultProps}
          timeCap={12}
          onTimeCapChange={onTimeCapChange}
          testID="wod-config"
        />
      );

      fireEvent.press(getByTestId('wod-config-decrement'));
      expect(onTimeCapChange).toHaveBeenCalledWith(11);
    });

    it('should not decrement below 1', () => {
      const onTimeCapChange = jest.fn();
      const { getByTestId } = render(
        <WodConfigStep
          {...defaultProps}
          timeCap={1}
          onTimeCapChange={onTimeCapChange}
          testID="wod-config"
        />
      );

      fireEvent.press(getByTestId('wod-config-decrement'));
      expect(onTimeCapChange).not.toHaveBeenCalled();
    });

    it('should call onTimeCapChange when quick option is pressed', () => {
      const onTimeCapChange = jest.fn();
      const { getByTestId } = render(
        <WodConfigStep
          {...defaultProps}
          onTimeCapChange={onTimeCapChange}
          testID="wod-config"
        />
      );

      fireEvent.press(getByTestId('wod-config-time-20'));
      expect(onTimeCapChange).toHaveBeenCalledWith(20);
    });

    it('should render quick select options for time', () => {
      const { getByText } = render(<WodConfigStep {...defaultProps} />);

      expect(getByText('5')).toBeTruthy();
      expect(getByText('10')).toBeTruthy();
      expect(getByText('15')).toBeTruthy();
      expect(getByText('20')).toBeTruthy();
    });
  });

  describe('EMOM mode', () => {
    const emomProps = {
      ...defaultProps,
      wodType: 'EMOM' as const,
    };

    it('should render time configuration for EMOM', () => {
      const { getByText } = render(<WodConfigStep {...emomProps} />);

      expect(getByText('EMOM')).toBeTruthy();
      expect(getByText('workoutBuilder.configTime')).toBeTruthy();
    });

    it('should show EMOM hint', () => {
      const { getByText } = render(<WodConfigStep {...emomProps} />);

      expect(getByText('workoutBuilder.emomHint')).toBeTruthy();
    });
  });

  describe('For Time mode', () => {
    const forTimeProps = {
      ...defaultProps,
      wodType: 'For Time' as const,
      timeCap: null,
      rounds: 3,
    };

    it('should render rounds configuration for For Time', () => {
      const { getByText } = render(<WodConfigStep {...forTimeProps} />);

      expect(getByText('For Time')).toBeTruthy();
      expect(getByText('workoutBuilder.configRounds')).toBeTruthy();
      expect(getByText('workoutBuilder.rounds')).toBeTruthy();
    });

    it('should display current rounds value', () => {
      const { getAllByText } = render(<WodConfigStep {...forTimeProps} rounds={5} />);

      // 5 appears in both the main display and quick options
      expect(getAllByText('5').length).toBeGreaterThan(0);
    });

    it('should call onRoundsChange when increment is pressed', () => {
      const onRoundsChange = jest.fn();
      const { getByTestId } = render(
        <WodConfigStep
          {...forTimeProps}
          rounds={3}
          onRoundsChange={onRoundsChange}
          testID="wod-config"
        />
      );

      fireEvent.press(getByTestId('wod-config-increment'));
      expect(onRoundsChange).toHaveBeenCalledWith(4);
    });

    it('should call onRoundsChange when decrement is pressed', () => {
      const onRoundsChange = jest.fn();
      const { getByTestId } = render(
        <WodConfigStep
          {...forTimeProps}
          rounds={3}
          onRoundsChange={onRoundsChange}
          testID="wod-config"
        />
      );

      fireEvent.press(getByTestId('wod-config-decrement'));
      expect(onRoundsChange).toHaveBeenCalledWith(2);
    });

    it('should not decrement below 1', () => {
      const onRoundsChange = jest.fn();
      const { getByTestId } = render(
        <WodConfigStep
          {...forTimeProps}
          rounds={1}
          onRoundsChange={onRoundsChange}
          testID="wod-config"
        />
      );

      fireEvent.press(getByTestId('wod-config-decrement'));
      expect(onRoundsChange).not.toHaveBeenCalled();
    });

    it('should not increment above 10', () => {
      const onRoundsChange = jest.fn();
      const { getByTestId } = render(
        <WodConfigStep
          {...forTimeProps}
          rounds={10}
          onRoundsChange={onRoundsChange}
          testID="wod-config"
        />
      );

      fireEvent.press(getByTestId('wod-config-increment'));
      expect(onRoundsChange).not.toHaveBeenCalled();
    });

    it('should call onRoundsChange when quick option is pressed', () => {
      const onRoundsChange = jest.fn();
      const { getByTestId } = render(
        <WodConfigStep
          {...forTimeProps}
          onRoundsChange={onRoundsChange}
          testID="wod-config"
        />
      );

      fireEvent.press(getByTestId('wod-config-rounds-5'));
      expect(onRoundsChange).toHaveBeenCalledWith(5);
    });

    it('should not show EMOM hint for For Time', () => {
      const { queryByText } = render(<WodConfigStep {...forTimeProps} />);

      expect(queryByText('workoutBuilder.emomHint')).toBeNull();
    });
  });

  it('should use default testID when not provided', () => {
    const { getByTestId } = render(<WodConfigStep {...defaultProps} />);

    expect(getByTestId('wod-config-step')).toBeTruthy();
  });

  it('should show dash when value is null', () => {
    const { getByText } = render(
      <WodConfigStep {...defaultProps} timeCap={null} />
    );

    expect(getByText('-')).toBeTruthy();
  });
});

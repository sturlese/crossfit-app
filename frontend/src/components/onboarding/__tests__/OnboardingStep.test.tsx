import React from 'react';
import { render } from '@testing-library/react-native';
import { Text, View } from 'react-native';
import { OnboardingStep } from '../OnboardingStep';

describe('OnboardingStep', () => {
  it('renders title correctly', () => {
    const { getByText } = render(
      <OnboardingStep title="Welcome">
        <Text>Content</Text>
      </OnboardingStep>
    );

    expect(getByText('Welcome')).toBeTruthy();
  });

  it('renders subtitle when provided', () => {
    const { getByText } = render(
      <OnboardingStep title="Welcome" subtitle="Get started with Chalk">
        <Text>Content</Text>
      </OnboardingStep>
    );

    expect(getByText('Welcome')).toBeTruthy();
    expect(getByText('Get started with Chalk')).toBeTruthy();
  });

  it('does not render subtitle when not provided', () => {
    const { queryByText, getByText } = render(
      <OnboardingStep title="Welcome">
        <Text>Content</Text>
      </OnboardingStep>
    );

    expect(getByText('Welcome')).toBeTruthy();
    expect(queryByText('Get started')).toBeNull();
  });

  it('renders children correctly', () => {
    const { getByTestId } = render(
      <OnboardingStep title="Test">
        <View testID="child-content">
          <Text>Child Content</Text>
        </View>
      </OnboardingStep>
    );

    expect(getByTestId('child-content')).toBeTruthy();
  });

  it('renders with testID', () => {
    const { getByTestId } = render(
      <OnboardingStep title="Test" testID="step-test">
        <Text>Content</Text>
      </OnboardingStep>
    );

    expect(getByTestId('step-test')).toBeTruthy();
  });

  it('has correct accessibility role on title', () => {
    const { getByRole } = render(
      <OnboardingStep title="Welcome to Chalk">
        <Text>Content</Text>
      </OnboardingStep>
    );

    const header = getByRole('header');
    expect(header).toBeTruthy();
    expect(header.props.children).toBe('Welcome to Chalk');
  });

  it('renders multiple children', () => {
    const { getByTestId } = render(
      <OnboardingStep title="Test">
        <View testID="child-1" />
        <View testID="child-2" />
        <View testID="child-3" />
      </OnboardingStep>
    );

    expect(getByTestId('child-1')).toBeTruthy();
    expect(getByTestId('child-2')).toBeTruthy();
    expect(getByTestId('child-3')).toBeTruthy();
  });

  it('renders long title and subtitle correctly', () => {
    const longTitle = 'This is a very long title that should still render correctly';
    const longSubtitle =
      'This is a very long subtitle with lots of information that spans multiple lines';

    const { getByText } = render(
      <OnboardingStep title={longTitle} subtitle={longSubtitle}>
        <Text>Content</Text>
      </OnboardingStep>
    );

    expect(getByText(longTitle)).toBeTruthy();
    expect(getByText(longSubtitle)).toBeTruthy();
  });

  it('applies centered text alignment to header elements', () => {
    const { getByText } = render(
      <OnboardingStep title="Centered Title" subtitle="Centered Subtitle">
        <Text>Content</Text>
      </OnboardingStep>
    );

    const title = getByText('Centered Title');
    const subtitle = getByText('Centered Subtitle');

    const titleStyle = Array.isArray(title.props.style)
      ? title.props.style.flat()
      : [title.props.style];
    const subtitleStyle = Array.isArray(subtitle.props.style)
      ? subtitle.props.style.flat()
      : [subtitle.props.style];

    const isTitleCentered = titleStyle.some((s: any) => s && s.textAlign === 'center');
    const isSubtitleCentered = subtitleStyle.some(
      (s: any) => s && s.textAlign === 'center'
    );

    expect(isTitleCentered).toBe(true);
    expect(isSubtitleCentered).toBe(true);
  });
});

// Mock for react-native-reanimated
// Provides simple animated components that work in the test environment

const React = require('react');

// Create simple forwardRef components that just pass through props
// Using Fragment-like behavior since we can't use RN components directly
const createAnimatedComponent = (name) => {
  const Component = React.forwardRef(function AnimatedComponent(props, ref) {
    const { children, testID, accessibilityRole, accessibilityLabel, accessibilityHint, accessibilityState, onPress, onPressIn, onPressOut, style, ...rest } = props;

    // Return children wrapped in the minimum React structure
    // The test renderer will handle these props
    return children;
  });
  Component.displayName = `Animated.${name}`;
  return Component;
};

// Create mock animated components
const AnimatedView = createAnimatedComponent('View');
const AnimatedText = createAnimatedComponent('Text');
const AnimatedImage = createAnimatedComponent('Image');
const AnimatedScrollView = createAnimatedComponent('ScrollView');
const AnimatedFlatList = createAnimatedComponent('FlatList');

const mockUseSharedValue = jest.fn((initial) => {
  const ref = { value: initial };
  return ref;
});
const mockUseAnimatedStyle = jest.fn(() => ({}));
const mockWithTiming = jest.fn((value) => value);
const mockWithSpring = jest.fn((value) => value);
const mockRunOnJS = jest.fn((fn) => fn);
const mockUseDerivedValue = jest.fn((fn) => ({ value: typeof fn === 'function' ? fn() : fn }));

const Easing = {
  linear: jest.fn(),
  ease: jest.fn(),
  quad: jest.fn(),
  cubic: jest.fn(),
  poly: jest.fn(),
  sin: jest.fn(),
  circle: jest.fn(),
  exp: jest.fn(),
  elastic: jest.fn(),
  back: jest.fn(),
  bounce: jest.fn(),
  bezier: jest.fn(() => jest.fn()),
  in: jest.fn(),
  out: jest.fn(),
  inOut: jest.fn(),
};

// Helper to create chainable animation mocks
const createChainableAnimation = () => {
  const chainable = {
    duration: jest.fn(() => chainable),
    delay: jest.fn(() => chainable),
    springify: jest.fn(() => chainable),
    damping: jest.fn(() => chainable),
    stiffness: jest.fn(() => chainable),
    withInitialValues: jest.fn(() => chainable),
    withCallback: jest.fn(() => chainable),
    easing: jest.fn(() => chainable),
    randomDelay: jest.fn(() => chainable),
  };
  return chainable;
};

module.exports = {
  __esModule: true,
  default: {
    call: jest.fn(),
    createAnimatedComponent: jest.fn((component) => component),
    Value: jest.fn(),
    event: jest.fn(),
    add: jest.fn(),
    eq: jest.fn(),
    set: jest.fn(),
    cond: jest.fn(),
    interpolate: jest.fn(),
    View: AnimatedView,
    Text: AnimatedText,
    Image: AnimatedImage,
    ScrollView: AnimatedScrollView,
    FlatList: AnimatedFlatList,
    delay: jest.fn(),
    parallel: jest.fn(),
    sequence: jest.fn(),
    timing: jest.fn(),
    spring: jest.fn(),
    decay: jest.fn(),
    loop: jest.fn(),
    runOnJS: mockRunOnJS,
    runOnUI: mockRunOnJS,
    useSharedValue: mockUseSharedValue,
    useAnimatedStyle: mockUseAnimatedStyle,
    useAnimatedGestureHandler: jest.fn(() => ({})),
    useAnimatedScrollHandler: jest.fn(() => ({})),
    withTiming: mockWithTiming,
    withSpring: mockWithSpring,
    withDecay: jest.fn((value) => value),
    withDelay: jest.fn((_, value) => value),
    withSequence: jest.fn((...values) => values[0]),
    withRepeat: jest.fn((value) => value),
    cancelAnimation: jest.fn(),
    Easing,
  },
  useSharedValue: mockUseSharedValue,
  useAnimatedStyle: mockUseAnimatedStyle,
  useAnimatedGestureHandler: jest.fn(() => ({})),
  useAnimatedScrollHandler: jest.fn(() => ({})),
  useDerivedValue: mockUseDerivedValue,
  withTiming: mockWithTiming,
  withSpring: mockWithSpring,
  withDelay: jest.fn((_, value) => value),
  withSequence: jest.fn((...values) => values[0]),
  withRepeat: jest.fn((value) => value),
  cancelAnimation: jest.fn(),
  runOnJS: mockRunOnJS,
  runOnUI: mockRunOnJS,
  Layout: {
    duration: jest.fn(() => ({ damping: jest.fn(() => ({})), springify: jest.fn(() => ({})) })),
    springify: jest.fn(() => ({})),
    damping: jest.fn(() => ({})),
    stiffness: jest.fn(() => ({})),
  },
  // Chainable animation creators
  FadeIn: createChainableAnimation(),
  FadeOut: createChainableAnimation(),
  FadeInUp: createChainableAnimation(),
  FadeInDown: createChainableAnimation(),
  FadeInLeft: createChainableAnimation(),
  FadeInRight: createChainableAnimation(),
  FadeOutUp: createChainableAnimation(),
  FadeOutDown: createChainableAnimation(),
  FadeOutLeft: createChainableAnimation(),
  FadeOutRight: createChainableAnimation(),
  SlideInUp: createChainableAnimation(),
  SlideInDown: createChainableAnimation(),
  SlideInLeft: createChainableAnimation(),
  SlideInRight: createChainableAnimation(),
  SlideOutUp: createChainableAnimation(),
  SlideOutDown: createChainableAnimation(),
  SlideOutLeft: createChainableAnimation(),
  SlideOutRight: createChainableAnimation(),
  ZoomIn: createChainableAnimation(),
  ZoomOut: createChainableAnimation(),
  BounceIn: createChainableAnimation(),
  BounceOut: createChainableAnimation(),
  FlipInXUp: createChainableAnimation(),
  FlipOutXUp: createChainableAnimation(),
  interpolate: jest.fn((value, inputRange, outputRange) => value),
  interpolateColor: jest.fn((value, inputRange, outputRange) => outputRange[0]),
  Extrapolation: {
    CLAMP: 'clamp',
    EXTEND: 'extend',
    IDENTITY: 'identity',
  },
  Easing,
};

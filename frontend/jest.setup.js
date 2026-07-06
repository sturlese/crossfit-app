// Jest setup file for Expo/React Native
// IMPORTANT: Do NOT use jest.requireActual('react-native') - it loads TurboModules that fail in Jest

// Mock expo's internal modules first to prevent import.meta issues
jest.mock('expo/src/winter/runtime.native', () => ({}));
jest.mock('expo-modules-core', () => ({
  requireNativeModule: jest.fn(() => ({})),
  requireOptionalNativeModule: jest.fn(() => null),
  NativeModulesProxy: {},
  EventEmitter: jest.fn(() => ({
    addListener: jest.fn(),
    removeAllListeners: jest.fn(),
  })),
  Platform: {
    OS: 'ios',
    select: jest.fn((obj) => obj.ios),
  },
}));

// Mock Platform specifically without loading all of react-native
jest.mock('react-native/Libraries/Utilities/Platform', () => ({
  OS: 'ios',
  select: jest.fn((obj) => obj.ios),
  Version: 17,
  isPad: false,
  isTVOS: false,
  isTV: false,
  constants: {
    reactNativeVersion: { major: 0, minor: 79, patch: 3 },
  },
}));

// Mock FlatList to avoid VirtualizedList Platform.OS access
jest.mock('react-native/Libraries/Lists/FlatList', () => {
  const React = require('react');
  const MockFlatList = React.forwardRef(({ data, renderItem, keyExtractor, ListHeaderComponent, ListFooterComponent, ...props }, ref) => {
    const items = data || [];
    return React.createElement(
      'View',
      { ref, ...props },
      ListHeaderComponent ? (typeof ListHeaderComponent === 'function' ? ListHeaderComponent() : ListHeaderComponent) : null,
      items.map((item, index) => {
        const key = keyExtractor ? keyExtractor(item, index) : String(index);
        return React.createElement('View', { key }, renderItem({ item, index }));
      }),
      ListFooterComponent ? (typeof ListFooterComponent === 'function' ? ListFooterComponent() : ListFooterComponent) : null
    );
  });
  MockFlatList.displayName = 'FlatList';
  return MockFlatList;
});

// Mock Expo modules
jest.mock('expo-constants', () => ({
  expoConfig: {
    extra: {
      SUPABASE_URL: 'http://localhost:54321',
      SUPABASE_ANON_KEY: 'test-anon-key',
      DEV_LOGIN_EMAIL: 'dev@fake.com',
      DEV_LOGIN_PASSWORD: 'test-dev-password',
    },
  },
  isDevice: false,
  appOwnership: 'expo',
  executionEnvironment: 'storeClient',
}));

jest.mock('expo-apple-authentication', () => ({
  signInAsync: jest.fn(),
  isAvailableAsync: jest.fn(() => Promise.resolve(true)),
  AppleAuthenticationScope: {
    FULL_NAME: 0,
    EMAIL: 1,
  },
  AppleAuthenticationButtonType: {
    SIGN_IN: 0,
  },
  AppleAuthenticationButtonStyle: {
    BLACK: 0,
  },
  AppleAuthenticationCredentialState: {
    AUTHORIZED: 1,
  },
  AppleAuthenticationButton: 'AppleAuthenticationButton',
}));

jest.mock('expo-asset', () => ({
  Asset: {
    fromModule: jest.fn(() => ({ downloadAsync: jest.fn() })),
  },
}));

jest.mock('expo-font', () => ({
  useFonts: jest.fn(() => [true]),
}));

jest.mock('@expo-google-fonts/montserrat', () => ({
  useFonts: jest.fn(() => [true]),
  Montserrat_500Medium: 'Montserrat_500Medium',
  Montserrat_700Bold: 'Montserrat_700Bold',
}));

jest.mock('@expo-google-fonts/roboto-mono', () => ({
  RobotoMono_700Bold: 'RobotoMono_700Bold',
}));

// Mock React Navigation
jest.mock('@react-navigation/native', () => ({
  useNavigation: jest.fn(() => ({
    navigate: jest.fn(),
    replace: jest.fn(),
    goBack: jest.fn(),
    canGoBack: jest.fn(() => true),
    reset: jest.fn(),
    dispatch: jest.fn(),
    addListener: jest.fn(() => jest.fn()),
  })),
  useRoute: jest.fn(() => ({
    params: {},
  })),
  NavigationContainer: ({ children }) => children,
  createNavigationContainerRef: jest.fn(),
}));

jest.mock('@react-navigation/native-stack', () => ({
  createNativeStackNavigator: jest.fn(() => ({
    Navigator: ({ children }) => children,
    Screen: ({ children }) => children,
  })),
}));

jest.mock('@react-navigation/bottom-tabs', () => ({
  createBottomTabNavigator: jest.fn(() => ({
    Navigator: ({ children }) => children,
    Screen: ({ children }) => children,
  })),
}));

// Mock AsyncStorage
const mockAsyncStorage = {
  getItem: jest.fn(() => Promise.resolve(null)),
  setItem: jest.fn(() => Promise.resolve()),
  removeItem: jest.fn(() => Promise.resolve()),
  clear: jest.fn(() => Promise.resolve()),
  getAllKeys: jest.fn(() => Promise.resolve([])),
  multiGet: jest.fn(() => Promise.resolve([])),
  multiSet: jest.fn(() => Promise.resolve()),
};
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: mockAsyncStorage,
  ...mockAsyncStorage,
}));

// Mock Supabase
jest.mock('./src/services/supabase', () => ({
  supabase: {
    auth: {
      getSession: jest.fn(() => Promise.resolve({ data: { session: null }, error: null })),
      getUser: jest.fn(() => Promise.resolve({ data: { user: null }, error: null })),
      signInWithPassword: jest.fn(),
      signInWithIdToken: jest.fn(),
      signOut: jest.fn(() => Promise.resolve({ error: null })),
      refreshSession: jest.fn(),
      onAuthStateChange: jest.fn(() => ({ data: { subscription: { unsubscribe: jest.fn() } } })),
    },
    from: jest.fn(() => ({
      select: jest.fn().mockReturnThis(),
      insert: jest.fn().mockReturnThis(),
      update: jest.fn().mockReturnThis(),
      upsert: jest.fn().mockReturnThis(),
      delete: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      single: jest.fn(() => Promise.resolve({ data: null, error: null })),
      or: jest.fn().mockReturnThis(),
      not: jest.fn().mockReturnThis(),
      range: jest.fn().mockReturnThis(),
      order: jest.fn().mockReturnThis(),
    })),
  },
}));

// Mock Lottie
jest.mock('lottie-react-native', () => 'LottieView');

// Mock react-native-youtube-iframe
jest.mock('react-native-youtube-iframe', () => ({
  __esModule: true,
  default: 'YoutubePlayer',
}));

// Mock react-native-webview
jest.mock('react-native-webview', () => ({
  WebView: 'WebView',
}));

// Mock gesture handler - use simple mock objects
jest.mock('react-native-gesture-handler', () => ({
  Swipeable: 'Swipeable',
  DrawerLayout: 'DrawerLayout',
  State: {},
  ScrollView: 'ScrollView',
  Slider: 'Slider',
  Switch: 'Switch',
  TextInput: 'TextInput',
  ToolbarAndroid: 'ToolbarAndroid',
  ViewPagerAndroid: 'ViewPagerAndroid',
  DrawerLayoutAndroid: 'DrawerLayoutAndroid',
  WebView: 'WebView',
  NativeViewGestureHandler: 'NativeViewGestureHandler',
  TapGestureHandler: 'TapGestureHandler',
  FlingGestureHandler: 'FlingGestureHandler',
  ForceTouchGestureHandler: 'ForceTouchGestureHandler',
  LongPressGestureHandler: 'LongPressGestureHandler',
  PanGestureHandler: 'PanGestureHandler',
  PinchGestureHandler: 'PinchGestureHandler',
  RotationGestureHandler: 'RotationGestureHandler',
  RawButton: 'RawButton',
  BaseButton: 'BaseButton',
  RectButton: 'RectButton',
  BorderlessButton: 'BorderlessButton',
  FlatList: 'FlatList',
  gestureHandlerRootHOC: jest.fn((component) => component),
  GestureHandlerRootView: ({ children }) => children,
  Directions: {},
}));

// Mock react-native-reanimated with proper hooks
jest.mock('react-native-reanimated', () => {
  const React = require('react');

  // Create a shared value that returns a mutable object
  const useSharedValue = (initial) => {
    const ref = React.useRef({ value: initial });
    return ref.current;
  };

  const useAnimatedStyle = () => ({});
  const useDerivedValue = (fn) => ({ value: typeof fn === 'function' ? fn() : fn });
  const withTiming = (value) => value;
  const withSpring = (value) => value;
  const withDelay = (_, value) => value;
  const withSequence = (...values) => values[0];
  const withRepeat = (value) => value;
  const runOnJS = (fn) => fn;
  const runOnUI = (fn) => fn;
  const interpolate = (value) => value;
  const interpolateColor = (value, inputRange, outputRange) => outputRange ? outputRange[0] : '#000';

  // Create chainable animation mocks
  const createChainableAnimation = () => {
    const chainable = {
      duration: () => chainable,
      delay: () => chainable,
      springify: () => chainable,
      damping: () => chainable,
      stiffness: () => chainable,
      withInitialValues: () => chainable,
      withCallback: () => chainable,
      easing: () => chainable,
      randomDelay: () => chainable,
    };
    return chainable;
  };

  // Simple animated component wrapper
  const createAnimatedComponent = (Component) => {
    return React.forwardRef((props, ref) => {
      return React.createElement(Component || 'View', { ...props, ref });
    });
  };

  const AnimatedView = React.forwardRef(({ children, ...props }, ref) =>
    React.createElement('View', { ref, ...props }, children)
  );
  const AnimatedText = React.forwardRef(({ children, ...props }, ref) =>
    React.createElement('Text', { ref, ...props }, children)
  );

  return {
    __esModule: true,
    default: {
      createAnimatedComponent,
      View: AnimatedView,
      Text: AnimatedText,
      Image: AnimatedView,
      ScrollView: AnimatedView,
      FlatList: AnimatedView,
    },
    useSharedValue,
    useAnimatedStyle,
    useDerivedValue,
    useAnimatedGestureHandler: () => ({}),
    useAnimatedScrollHandler: () => ({}),
    withTiming,
    withSpring,
    withDelay,
    withSequence,
    withRepeat,
    withDecay: (value) => value,
    cancelAnimation: () => {},
    runOnJS,
    runOnUI,
    interpolate,
    interpolateColor,
    Extrapolation: { CLAMP: 'clamp', EXTEND: 'extend', IDENTITY: 'identity' },
    Easing: {
      linear: () => {},
      ease: () => {},
      bezier: () => () => {},
      in: () => {},
      out: () => {},
      inOut: () => {},
    },
    Layout: {
      duration: () => ({ damping: () => ({}), springify: () => ({}) }),
      springify: () => ({}),
      damping: () => ({}),
      stiffness: () => ({}),
    },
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
  };
});

// Mock safe area context
jest.mock('react-native-safe-area-context', () => {
  const React = require('react');
  return {
    SafeAreaProvider: ({ children }) => children,
    SafeAreaView: React.forwardRef(({ children, ...props }, ref) => {
      return React.createElement('View', { ref, ...props }, children);
    }),
    useSafeAreaInsets: jest.fn(() => ({ top: 0, bottom: 0, left: 0, right: 0 })),
  };
});

// Mock screens
jest.mock('react-native-screens', () => ({
  enableScreens: jest.fn(),
}));

// Mock linear gradient
jest.mock('expo-linear-gradient', () => {
  const React = require('react');
  const MockLinearGradient = React.forwardRef(({ children, ...props }, ref) => {
    return React.createElement('View', { ref, ...props }, children);
  });
  MockLinearGradient.displayName = 'LinearGradient';
  return {
    LinearGradient: MockLinearGradient,
  };
});

// Mock expo-localization
jest.mock('expo-localization', () => ({
  getLocales: jest.fn(() => [
    { languageCode: 'en', regionCode: 'US' }
  ]),
  locale: 'en-US',
  timezone: 'America/New_York',
  isRTL: false,
}));

// Mock i18next
jest.mock('react-i18next', () => ({
  useTranslation: jest.fn(() => ({
    t: jest.fn((key) => key),
    i18n: {
      language: 'en',
      changeLanguage: jest.fn(() => Promise.resolve()),
    },
  })),
  initReactI18next: {
    type: '3rdParty',
    init: jest.fn(),
  },
}));

// Note: @expo/vector-icons is mocked in __mocks__/@expo/vector-icons.js
// Note: @expo/vector-icons/MaterialCommunityIcons is mocked in __mocks__/@expo/vector-icons/MaterialCommunityIcons.js

// Mock Amplitude
jest.mock('@amplitude/analytics-react-native', () => ({
  init: jest.fn(() => Promise.resolve()),
  track: jest.fn(() => Promise.resolve()),
  identify: jest.fn(() => Promise.resolve()),
  setUserId: jest.fn(() => Promise.resolve()),
  reset: jest.fn(() => Promise.resolve()),
  Identify: jest.fn(() => ({
    set: jest.fn().mockReturnThis(),
  })),
}));

// Mock expo-secure-store
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(() => Promise.resolve(null)),
  setItemAsync: jest.fn(() => Promise.resolve()),
  deleteItemAsync: jest.fn(() => Promise.resolve()),
}));

// Mock expo-store-review
jest.mock('expo-store-review', () => ({
  isAvailableAsync: jest.fn(() => Promise.resolve(true)),
  requestReview: jest.fn(() => Promise.resolve()),
  hasAction: jest.fn(() => Promise.resolve(false)),
}));

// Mock expo-haptics
jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  notificationAsync: jest.fn(() => Promise.resolve()),
  selectionAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: {
    Light: 'light',
    Medium: 'medium',
    Heavy: 'heavy',
    Rigid: 'rigid',
    Soft: 'soft',
  },
  NotificationFeedbackType: {
    Success: 'success',
    Warning: 'warning',
    Error: 'error',
  },
}));

// Mock expo-sharing
jest.mock('expo-sharing', () => ({
  isAvailableAsync: jest.fn(() => Promise.resolve(true)),
  shareAsync: jest.fn(() => Promise.resolve()),
}));

// Mock expo-file-system
jest.mock('expo-file-system', () => ({
  documentDirectory: '/mock/document/directory/',
  cacheDirectory: '/mock/cache/directory/',
  getInfoAsync: jest.fn(() => Promise.resolve({ exists: true, uri: 'mock-uri', size: 1000 })),
  readAsStringAsync: jest.fn(() => Promise.resolve('mock-content')),
  writeAsStringAsync: jest.fn(() => Promise.resolve()),
  deleteAsync: jest.fn(() => Promise.resolve()),
  moveAsync: jest.fn(() => Promise.resolve()),
  copyAsync: jest.fn(() => Promise.resolve()),
  makeDirectoryAsync: jest.fn(() => Promise.resolve()),
  readDirectoryAsync: jest.fn(() => Promise.resolve([])),
  downloadAsync: jest.fn(() => Promise.resolve({ uri: 'mock-uri', status: 200 })),
  createDownloadResumable: jest.fn(),
}));

// Mock react-native-view-shot
jest.mock('react-native-view-shot', () => ({
  captureRef: jest.fn(() => Promise.resolve('mock-uri')),
}));

// Mock @gorhom/bottom-sheet
jest.mock('@gorhom/bottom-sheet', () => ({
  __esModule: true,
  default: 'BottomSheet',
  BottomSheetModal: 'BottomSheetModal',
  BottomSheetModalProvider: ({ children }) => children,
  BottomSheetView: 'BottomSheetView',
  BottomSheetScrollView: 'BottomSheetScrollView',
  BottomSheetFlatList: 'BottomSheetFlatList',
  BottomSheetBackdrop: 'BottomSheetBackdrop',
  useBottomSheet: jest.fn(() => ({
    expand: jest.fn(),
    collapse: jest.fn(),
    close: jest.fn(),
  })),
  useBottomSheetModal: jest.fn(() => ({
    present: jest.fn(),
    dismiss: jest.fn(),
  })),
}));

// Global test utilities
global.fetch = jest.fn(() =>
  Promise.resolve({
    ok: true,
    json: () => Promise.resolve({}),
  })
);

// Silence specific console warnings during tests (optional)
const originalWarn = console.warn;
const originalError = console.error;

console.warn = (...args) => {
  // Filter out known noisy warnings
  if (args[0]?.includes?.('componentWillReceiveProps') ||
      args[0]?.includes?.('componentWillMount')) {
    return;
  }
  originalWarn(...args);
};

console.error = (...args) => {
  // Filter out known test-related errors
  if (args[0]?.includes?.('Warning: ReactDOM.render')) {
    return;
  }
  originalError(...args);
};

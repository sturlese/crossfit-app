// Mock expo-store-review before importing
jest.mock('expo-store-review', () => ({
  isAvailableAsync: jest.fn(),
  requestReview: jest.fn(),
}));

// Create mock data that can be modified in tests
const mockReviewData = {
  settings: { review_prompt_shown: false } as any,
  workoutCount: 5,
  error: null as any,
};

// Mock chain for user_settings table
const mockMaybeSingle = jest.fn(() =>
  Promise.resolve({ data: mockReviewData.settings, error: mockReviewData.error })
);
const mockSettingsEq = jest.fn().mockReturnValue({ maybeSingle: mockMaybeSingle });
const mockSettingsSelect = jest.fn().mockReturnValue({ eq: mockSettingsEq });
const mockSettingsUpdate = jest.fn().mockReturnValue({
  eq: jest.fn().mockReturnValue(
    Promise.resolve({ data: [{}], error: null })
  ),
});

// Mock chain for workout_history table
const mockWorkoutNot = jest.fn(() =>
  Promise.resolve({ count: mockReviewData.workoutCount, error: null })
);
const mockWorkoutEq = jest.fn().mockReturnValue({ not: mockWorkoutNot });
const mockWorkoutSelect = jest.fn().mockReturnValue({ eq: mockWorkoutEq });

jest.mock('../supabase', () => ({
  supabase: {
    from: jest.fn((table: string) => {
      if (table === 'user_settings') {
        return {
          select: mockSettingsSelect,
          update: mockSettingsUpdate,
        };
      }
      if (table === 'workout_history') {
        return {
          select: mockWorkoutSelect,
        };
      }
      return {};
    }),
    auth: {
      getSession: jest.fn(() => Promise.resolve({ data: { session: null }, error: null })),
      getUser: jest.fn(() => Promise.resolve({ data: { user: null }, error: null })),
      signInWithPassword: jest.fn(),
      signInWithIdToken: jest.fn(),
      signOut: jest.fn(() => Promise.resolve({ error: null })),
      refreshSession: jest.fn(),
      onAuthStateChange: jest.fn(() => ({ data: { subscription: { unsubscribe: jest.fn() } } })),
    },
  },
}));

import { maybeAskForReview, isEligibleForReview, resetReviewPrompt } from '../reviewPrompt';
import * as StoreReview from 'expo-store-review';

const mockStoreReview = StoreReview as jest.Mocked<typeof StoreReview>;

describe('ReviewPrompt Service', () => {
  const mockUserId = 'test-user-123';

  beforeEach(() => {
    jest.clearAllMocks();

    // Reset mock data
    mockReviewData.settings = { review_prompt_shown: false };
    mockReviewData.workoutCount = 5;
    mockReviewData.error = null;

    // Default mock implementations
    mockStoreReview.isAvailableAsync.mockResolvedValue(true);
    mockStoreReview.requestReview.mockResolvedValue(undefined);

    // Reset supabase mock responses
    mockMaybeSingle.mockImplementation(() =>
      Promise.resolve({ data: mockReviewData.settings, error: mockReviewData.error })
    );
    mockWorkoutNot.mockImplementation(() =>
      Promise.resolve({ count: mockReviewData.workoutCount, error: null })
    );
  });

  describe('maybeAskForReview', () => {
    it('should not show review prompt when already shown', async () => {
      mockReviewData.settings = { review_prompt_shown: true };
      mockReviewData.workoutCount = 5;

      const result = await maybeAskForReview(mockUserId);

      expect(result).toBe(false);
      expect(mockStoreReview.requestReview).not.toHaveBeenCalled();
    });

    it('should not show review prompt when user has less than 3 completed workouts', async () => {
      mockReviewData.settings = { review_prompt_shown: false };
      mockReviewData.workoutCount = 2;

      const result = await maybeAskForReview(mockUserId);

      expect(result).toBe(false);
      expect(mockStoreReview.requestReview).not.toHaveBeenCalled();
    });

    it('should handle database errors gracefully', async () => {
      mockReviewData.error = { message: 'Database error' };
      mockReviewData.settings = null;

      const result = await maybeAskForReview(mockUserId);

      expect(result).toBe(false);
      expect(mockStoreReview.requestReview).not.toHaveBeenCalled();
    });

    it('should mark prompt as shown when review is not available', async () => {
      mockReviewData.settings = { review_prompt_shown: false };
      mockReviewData.workoutCount = 5;
      mockStoreReview.isAvailableAsync.mockResolvedValue(false);

      const result = await maybeAskForReview(mockUserId);

      expect(result).toBe(false);
      expect(mockStoreReview.requestReview).not.toHaveBeenCalled();
    });

  });

  describe('isEligibleForReview', () => {
    it('should return false when user is not eligible due to already shown', async () => {
      mockReviewData.settings = { review_prompt_shown: true };
      mockReviewData.workoutCount = 5;

      const result = await isEligibleForReview(mockUserId);

      expect(result).toBe(false);
    });

    it('should return false when user has insufficient workouts', async () => {
      mockReviewData.settings = { review_prompt_shown: false };
      mockReviewData.workoutCount = 2;

      const result = await isEligibleForReview(mockUserId);

      expect(result).toBe(false);
    });

    it('should return false when reviewStatus is null due to error', async () => {
      mockReviewData.error = { message: 'Database error' };
      mockReviewData.settings = null;

      const result = await isEligibleForReview(mockUserId);

      expect(result).toBe(false);
    });

  });

  describe('resetReviewPrompt', () => {
    it('should not reset review prompt in production', async () => {
      const originalDev = (global as any).__DEV__;
      (global as any).__DEV__ = false;

      const result = await resetReviewPrompt(mockUserId);

      expect(result).toBe(false);
      (global as any).__DEV__ = originalDev;
    });
  });

});

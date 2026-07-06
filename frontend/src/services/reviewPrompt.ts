import * as StoreReview from 'expo-store-review';
import { Alert } from 'react-native';
import { supabase } from './supabase';
import { createLogger } from './logging';

const log = createLogger('ReviewPrompt');

/**
 * Review prompt service with optimized queries and robust error handling
 * Following iOS and Android best practices for review requests
 */

interface ReviewStatus {
  review_prompt_shown: boolean;
  completed_workouts: number;
}

/**
 * Checks if the user should be prompted for a review and shows the native review dialog if appropriate.
 * 
 * Conditions:
 * - User has completed at least 3 workouts
 * - Review prompt has not been shown before
 * - Platform supports review prompts
 * 
 * @param userId - The authenticated user's UUID
 * @returns Promise<boolean> - true if review prompt was shown, false otherwise
 */
export async function maybeAskForReview(userId: string): Promise<boolean> {
  try {
    const reviewStatus = await getReviewStatus(userId);

    if (!reviewStatus) {
      log.warn('Could not retrieve user review status');
      return false;
    }

    if (reviewStatus.review_prompt_shown) {
      return false;
    }

    if (reviewStatus.completed_workouts < 3) {
      return false;
    }

    try {
      const isReviewAvailable = await StoreReview.isAvailableAsync();
      if (!isReviewAvailable) {
        await markReviewPromptShown(userId);
        return false;
      }

      await StoreReview.requestReview();
    } catch (nativeError) {
      // Fallback for Expo Go or platforms without native module
      Alert.alert(
        '⭐ Enjoying Chalk?',
        'It would help us a lot if you gave us 5 stars on the App Store',
        [
          { text: 'Later', style: 'cancel' },
          { text: '⭐ Rate', onPress: () => {} }
        ]
      );
    }

    // Mark the prompt as shown (regardless of user action)
    await markReviewPromptShown(userId);

    return true;

  } catch (error) {
    log.error('Unexpected error in maybeAskForReview:', error);
    return false;
  }
}

/**
 * Gets the user's review status using simple, reliable queries
 */
async function getReviewStatus(userId: string): Promise<ReviewStatus | null> {
  try {
    // Use maybeSingle() instead of single() to handle missing records
    const { data: settings, error: settingsError } = await supabase
      .from('user_settings')
      .select('review_prompt_shown')
      .eq('user_id', userId)
      .maybeSingle();

    if (settingsError) {
      log.error('Error fetching user settings:', settingsError);
      return null;
    }

    const { count, error: countError } = await supabase
      .from('workout_history')
      .select('*', { head: true, count: 'exact' })
      .eq('user_id', userId)
      .not('completed_at', 'is', null);

    if (countError) {
      log.error('Error counting completed workouts:', countError);
      return null;
    }

    return {
      review_prompt_shown: settings?.review_prompt_shown || false,
      completed_workouts: count || 0,
    };
  } catch (error) {
    log.error('Exception in getReviewStatus:', error);
    return null;
  }
}

/**
 * Marks the review prompt as shown for this user
 * Uses UPDATE instead of upsert to avoid constraint violations
 */
async function markReviewPromptShown(userId: string): Promise<void> {
  try {
    const { error } = await supabase
      .from('user_settings')
      .update({ review_prompt_shown: true })
      .eq('user_id', userId);

    if (error) {
      log.error('Error marking review prompt as shown:', error);
    }
  } catch (error) {
    log.error('Exception in markReviewPromptShown:', error);
  }
}

/**
 * Utility function to check if user is eligible for review prompt without showing it
 * Useful for UI logic or analytics
 */
export async function isEligibleForReview(userId: string): Promise<boolean> {
  const reviewStatus = await getReviewStatus(userId);
  
  if (!reviewStatus) return false;
  
  return !reviewStatus.review_prompt_shown && reviewStatus.completed_workouts >= 3;
}

/**
 * Force reset the review prompt flag (for testing or admin purposes)
 * Only use in development or with explicit user consent
 */
export async function resetReviewPrompt(userId: string): Promise<boolean> {
  if (!__DEV__) {
    return false;
  }

  try {
    const { error } = await supabase
      .from('user_settings')
      .update({ review_prompt_shown: false })
      .eq('user_id', userId);

    if (error) {
      log.error('Error resetting review prompt:', error);
      return false;
    }

    return true;
  } catch (error) {
    log.error('Exception in resetReviewPrompt:', error);
    return false;
  }
}
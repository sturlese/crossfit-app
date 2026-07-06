import { useCallback } from 'react';
import { maybeAskForReview } from '../services/reviewPrompt';
import { createLogger } from '../services/logging';

const log = createLogger('ReviewPrompt');

const TIMING_CONSTANTS = {
  REVIEW_PROMPT_DELAY: 2000, // ms to wait before showing review prompt
} as const;

export const useReviewPrompt = () => {
  const checkReviewPrompt = useCallback((userId: string) => {
    if (!userId) return;

    setTimeout(async () => {
      try {
        await maybeAskForReview(userId);
      } catch (error) {
        log.error('Error:', error);
      }
    }, TIMING_CONSTANTS.REVIEW_PROMPT_DELAY);
  }, []);

  return {
    checkReviewPrompt,
  };
};
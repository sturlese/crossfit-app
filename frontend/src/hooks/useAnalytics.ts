import { useService } from '../di';
import { IAnalyticsService } from '../services/analytics';

export const useAnalytics = (): IAnalyticsService => {
  return useService<IAnalyticsService>('analytics');
};
import { AmplitudeAnalyticsService } from '../../services/analytics';
import { serviceContainer } from '../ServiceContainer';

export const AnalyticsServiceProvider = {
  register: () => {
    serviceContainer.register('analytics', () => new AmplitudeAnalyticsService());
  },
};
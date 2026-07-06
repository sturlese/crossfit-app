// Authentication Events
export const AUTH_EVENTS = {
  USER_SIGNED_IN: 'User Signed In',
  USER_SIGNED_OUT: 'User Signed Out',
  AUTH_ERROR: 'Authentication Error',
} as const;

// WOD Generation Events
export const WOD_EVENTS = {
  GENERATION_STARTED: 'WOD Generation Started',
  GENERATION_COMPLETED: 'WOD Generated',
  GENERATION_FAILED: 'WOD Generation Failed',
  REGENERATION_REQUESTED: 'WOD Regeneration Requested',
} as const;

// Workout Execution Events
export const WORKOUT_EVENTS = {
  WORKOUT_STARTED: 'Workout Started',
  WORKOUT_PAUSED: 'Workout Paused',
  WORKOUT_RESUMED: 'Workout Resumed',
  WORKOUT_COMPLETED: 'Workout Completed',
  WORKOUT_ABANDONED: 'Workout Abandoned',
} as const;

// Settings Events
export const SETTINGS_EVENTS = {
  SETTINGS_CHANGED: 'Settings Changed',
  EQUIPMENT_PREFERENCES_UPDATED: 'Equipment Preferences Updated',
  LANGUAGE_CHANGED: 'Language Changed',
} as const;

// Onboarding Events
export const ONBOARDING_EVENTS = {
  ONBOARDING_STARTED: 'Onboarding Started',
  ONBOARDING_STEP_COMPLETED: 'Onboarding Step Completed',
  ONBOARDING_COMPLETED: 'Onboarding Completed',
} as const;

// Navigation Events
export const NAVIGATION_EVENTS = {
  SCREEN_VIEWED: 'Screen Viewed',
  APP_OPENED: 'App Opened',
  APP_BACKGROUNDED: 'App Backgrounded',
} as const;

// Custom Workout Events
export const CUSTOM_WORKOUT_EVENTS = {
  CUSTOM_WORKOUT_CREATED: 'Custom Workout Created',
  CUSTOM_WORKOUT_UPDATED: 'Custom Workout Updated',
  CUSTOM_WORKOUT_DELETED: 'Custom Workout Deleted',
  CUSTOM_WORKOUT_DUPLICATED: 'Custom Workout Duplicated',
  CUSTOM_WORKOUT_STARTED: 'Custom Workout Started',
  CUSTOM_WORKOUT_DRAFT_RECOVERED: 'Custom Workout Draft Recovered',
  CUSTOM_WORKOUT_BUILDER_STEP: 'Custom Workout Builder Step',
} as const;

// History Events
export const HISTORY_EVENTS = {
  HISTORY_VIEWED: 'History Viewed',
  HISTORY_VIEW_MODE_CHANGED: 'History View Mode Changed',
  CALENDAR_DAY_SELECTED: 'Calendar Day Selected',
  PAST_WORKOUT_VIEWED: 'Past Workout Viewed',
} as const;

// Error Events
export const ERROR_EVENTS = {
  APP_ERROR: 'App Error',
  SERVICE_ERROR: 'Service Error',
  COMPONENT_ERROR: 'Component Error',
} as const;

// Security Events
export const SECURITY_EVENTS = {
  BLOCKED_EMPTY_EMAIL_LOGIN: 'BLOCKED_EMPTY_EMAIL_LOGIN',
} as const;

// Export all events
export const ANALYTICS_EVENTS = {
  ...AUTH_EVENTS,
  ...WOD_EVENTS,
  ...WORKOUT_EVENTS,
  ...SETTINGS_EVENTS,
  ...ONBOARDING_EVENTS,
  ...NAVIGATION_EVENTS,
  ...CUSTOM_WORKOUT_EVENTS,
  ...HISTORY_EVENTS,
  ...ERROR_EVENTS,
  ...SECURITY_EVENTS,
} as const;

export type AnalyticsEventName = typeof ANALYTICS_EVENTS[keyof typeof ANALYTICS_EVENTS];
import { StateCreator } from 'zustand';

// Middleware to sync state with external services
type SyncOptions<T> = {
  syncActions?: Array<keyof T>;
  onSync?: (state: T, actionName: keyof T) => void;
  debounceMs?: number;
};

const syncImpl = <T>(
  config: StateCreator<T, [], [], T>,
  options: SyncOptions<T>
): StateCreator<T, [], [], T> => (set, get, api) => {
  const { syncActions = [], onSync, debounceMs = 300 } = options;
  
  let debounceTimeout: NodeJS.Timeout | null = null;

  const debouncedSync = (actionName: keyof T) => {
    if (debounceTimeout) {
      clearTimeout(debounceTimeout);
    }
    
    debounceTimeout = setTimeout(() => {
      onSync?.(get(), actionName);
    }, debounceMs);
  };

  // Create a proxy to intercept method calls
  const store = config(set, get, api);
  
  if (!onSync || syncActions.length === 0) {
    return store;
  }

  // Wrap sync actions with sync logic
  const wrappedStore = { ...store };
  
  syncActions.forEach((actionName) => {
    const originalAction = store[actionName];
    if (typeof originalAction === 'function') {
      wrappedStore[actionName] = ((...args: any[]) => {
        const result = (originalAction as Function).apply(store, args);
        debouncedSync(actionName);
        return result;
      }) as any;
    }
  });

  return wrappedStore;
};

export const sync = syncImpl;
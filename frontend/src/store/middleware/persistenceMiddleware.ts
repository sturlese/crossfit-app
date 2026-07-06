import AsyncStorage from '@react-native-async-storage/async-storage';
import { StateCreator, StoreMutatorIdentifier } from 'zustand';
import { createLogger } from '../../services/logging';

const log = createLogger('Persistence');

type PersistListener<T> = (state: T) => void;
type PersistOptions<T> = {
  name: string;
  storage?: {
    getItem: (name: string) => Promise<string | null>;
    setItem: (name: string, value: string) => Promise<void>;
    removeItem: (name: string) => Promise<void>;
  };
  partialize?: (state: T) => Partial<T>;
  onRehydrateStorage?: (state: T) => PersistListener<T> | void;
  version?: number;
  migrate?: (persistedState: any, version: number) => T | Promise<T>;
};

type PersistImpl = <T>(
  config: StateCreator<T, [], [], T>,
  options: PersistOptions<T>
) => StateCreator<T, [], [], T>;

type Persist = PersistImpl;

const persistImpl: PersistImpl = (config, options) => (set, get, api) => {
  const {
    name,
    storage = {
      getItem: AsyncStorage.getItem,
      setItem: AsyncStorage.setItem,
      removeItem: AsyncStorage.removeItem,
    },
    partialize = (state) => state,
    onRehydrateStorage,
    version = 0,
    migrate,
  } = options;

  let hasHydrated = false;

  const rehydrate = async () => {
    try {
      const item = await storage.getItem(name);
      if (item) {
        const parsed = JSON.parse(item);

        let state = parsed.state;
        if (migrate && parsed.version !== version) {
          state = await migrate(state, parsed.version);
        }

        set(state);

        const listener = onRehydrateStorage?.(get());
        if (listener) {
          listener(get());
        }
      }
    } catch (error) {
      log.error('Failed to rehydrate store:', error);
    } finally {
      hasHydrated = true;
    }
  };

  const store = config(
    (partial, replace) => {
      set(partial, replace);

      if (hasHydrated) {
        const state = partialize(get());
        storage.setItem(name, JSON.stringify({
          state,
          version,
        })).catch(error => {
          log.error('Failed to persist store:', error);
        });
      }
    },
    get,
    api
  );

  rehydrate();

  return store;
};

export const persist = persistImpl as unknown as Persist;

declare module 'zustand' {
  interface StoreMutators<S, A> {
    persist: Write<S, A>;
  }
}

type Write<T, U> = Omit<T, keyof U> & U;
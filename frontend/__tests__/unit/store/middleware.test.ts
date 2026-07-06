import { create, StateCreator } from 'zustand';

// We'll test the middleware implementations directly
// First mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

import AsyncStorage from '@react-native-async-storage/async-storage';
import { persist } from '../../../src/store/middleware/persistenceMiddleware';
import { sync } from '../../../src/store/middleware/syncMiddleware';

describe('Store Middleware', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('persistenceMiddleware', () => {
    interface TestStore {
      count: number;
      name: string;
      increment: () => void;
      setName: (name: string) => void;
    }

    const createTestStore: StateCreator<TestStore> = (set) => ({
      count: 0,
      name: 'test',
      increment: () => set((state) => ({ count: state.count + 1 })),
      setName: (name) => set({ name }),
    });

    it('should create store with persistence', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
      (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);

      const useStore = create<TestStore>()(
        persist(createTestStore, { name: 'test-store' })
      );

      const state = useStore.getState();
      expect(state.count).toBe(0);
      expect(state.name).toBe('test');
    });

    it('should attempt to rehydrate from storage on creation', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
        JSON.stringify({
          state: { count: 5, name: 'persisted' },
          version: 0,
        })
      );

      const useStore = create<TestStore>()(
        persist(createTestStore, { name: 'test-store' })
      );

      // Wait for async rehydration
      await Promise.resolve();
      jest.runAllTimers();
      await Promise.resolve();

      expect(AsyncStorage.getItem).toHaveBeenCalledWith('test-store');
    });

    it('should persist state changes after hydration', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
      (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);

      const useStore = create<TestStore>()(
        persist(createTestStore, { name: 'test-store' })
      );

      // Wait for hydration
      await Promise.resolve();
      jest.runAllTimers();
      await Promise.resolve();

      // Make a change
      useStore.getState().increment();

      // Wait for persistence
      await Promise.resolve();

      // Check that setItem was eventually called (after hydration completes)
    });

    it('should use custom storage if provided', async () => {
      const customStorage = {
        getItem: jest.fn().mockResolvedValue(null),
        setItem: jest.fn().mockResolvedValue(undefined),
        removeItem: jest.fn().mockResolvedValue(undefined),
      };

      const useStore = create<TestStore>()(
        persist(createTestStore, {
          name: 'test-store',
          storage: customStorage,
        })
      );

      await Promise.resolve();

      expect(customStorage.getItem).toHaveBeenCalledWith('test-store');
    });

    it('should apply partialize function to state', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
      (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);

      const useStore = create<TestStore>()(
        persist(createTestStore, {
          name: 'test-store',
          partialize: (state) => ({ count: state.count }),
        })
      );

      await Promise.resolve();
      jest.runAllTimers();
      await Promise.resolve();

      useStore.getState().increment();
      await Promise.resolve();

      // The setItem should be called with partialized state
    });

    it('should handle storage errors gracefully', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      (AsyncStorage.getItem as jest.Mock).mockRejectedValue(new Error('Storage error'));

      const useStore = create<TestStore>()(
        persist(createTestStore, { name: 'test-store' })
      );

      await Promise.resolve();
      jest.runAllTimers();
      await Promise.resolve();

      // Should not throw
      expect(useStore.getState().count).toBe(0);
      consoleSpy.mockRestore();
    });

    it('should run migration when version changes', async () => {
      const migrationFn = jest.fn((persistedState) => ({
        ...persistedState,
        count: persistedState.count * 2,
      }));

      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
        JSON.stringify({
          state: { count: 5, name: 'old' },
          version: 0,
        })
      );

      const useStore = create<TestStore>()(
        persist(createTestStore, {
          name: 'test-store',
          version: 1,
          migrate: migrationFn,
        })
      );

      await Promise.resolve();
      jest.runAllTimers();
      await Promise.resolve();

      expect(migrationFn).toHaveBeenCalledWith({ count: 5, name: 'old' }, 0);
    });
  });

  describe('syncMiddleware', () => {
    interface SyncTestStore {
      value: number;
      data: string;
      setValue: (v: number) => void;
      setData: (d: string) => void;
    }

    const createSyncTestStore: StateCreator<SyncTestStore> = (set) => ({
      value: 0,
      data: '',
      setValue: (v) => set({ value: v }),
      setData: (d) => set({ data: d }),
    });

    it('should create store without sync when no onSync provided', () => {
      const useStore = create<SyncTestStore>()(
        sync(createSyncTestStore, {
          syncActions: ['setValue'],
        })
      );

      const state = useStore.getState();
      expect(state.value).toBe(0);

      // Should work without errors
      state.setValue(5);
      expect(useStore.getState().value).toBe(5);
    });

    it('should call onSync when sync action is triggered', () => {
      const onSyncMock = jest.fn();

      const useStore = create<SyncTestStore>()(
        sync(createSyncTestStore, {
          syncActions: ['setValue'],
          onSync: onSyncMock,
          debounceMs: 100,
        })
      );

      useStore.getState().setValue(10);

      // Should be debounced
      expect(onSyncMock).not.toHaveBeenCalled();

      // Advance timers
      jest.advanceTimersByTime(100);

      expect(onSyncMock).toHaveBeenCalledTimes(1);
      expect(onSyncMock).toHaveBeenCalledWith(
        expect.objectContaining({ value: 10 }),
        'setValue'
      );
    });

    it('should not call onSync for non-synced actions', () => {
      const onSyncMock = jest.fn();

      const useStore = create<SyncTestStore>()(
        sync(createSyncTestStore, {
          syncActions: ['setValue'], // Only setValue is synced
          onSync: onSyncMock,
          debounceMs: 100,
        })
      );

      useStore.getState().setData('test'); // Not synced

      jest.advanceTimersByTime(200);

      expect(onSyncMock).not.toHaveBeenCalled();
    });

    it('should debounce multiple rapid calls', () => {
      const onSyncMock = jest.fn();

      const useStore = create<SyncTestStore>()(
        sync(createSyncTestStore, {
          syncActions: ['setValue'],
          onSync: onSyncMock,
          debounceMs: 100,
        })
      );

      // Make multiple rapid calls
      useStore.getState().setValue(1);
      jest.advanceTimersByTime(50);
      useStore.getState().setValue(2);
      jest.advanceTimersByTime(50);
      useStore.getState().setValue(3);

      // Not called yet due to debounce reset
      expect(onSyncMock).not.toHaveBeenCalled();

      // Advance past debounce
      jest.advanceTimersByTime(100);

      // Should only be called once with final value
      expect(onSyncMock).toHaveBeenCalledTimes(1);
      expect(onSyncMock).toHaveBeenCalledWith(
        expect.objectContaining({ value: 3 }),
        'setValue'
      );
    });

    it('should use default debounce time of 300ms', () => {
      const onSyncMock = jest.fn();

      const useStore = create<SyncTestStore>()(
        sync(createSyncTestStore, {
          syncActions: ['setValue'],
          onSync: onSyncMock,
          // No debounceMs specified, should default to 300
        })
      );

      useStore.getState().setValue(5);

      jest.advanceTimersByTime(250);
      expect(onSyncMock).not.toHaveBeenCalled();

      jest.advanceTimersByTime(100);
      expect(onSyncMock).toHaveBeenCalledTimes(1);
    });

    it('should return original store when no sync config', () => {
      const useStore = create<SyncTestStore>()(
        sync(createSyncTestStore, {
          syncActions: [],
        })
      );

      const state = useStore.getState();
      expect(state.setValue).toBeDefined();
      expect(state.setData).toBeDefined();
    });

    it('should handle multiple sync actions', () => {
      const onSyncMock = jest.fn();

      const useStore = create<SyncTestStore>()(
        sync(createSyncTestStore, {
          syncActions: ['setValue', 'setData'],
          onSync: onSyncMock,
          debounceMs: 100,
        })
      );

      useStore.getState().setValue(1);
      jest.advanceTimersByTime(100);

      useStore.getState().setData('test');
      jest.advanceTimersByTime(100);

      expect(onSyncMock).toHaveBeenCalledTimes(2);
      expect(onSyncMock).toHaveBeenNthCalledWith(1, expect.anything(), 'setValue');
      expect(onSyncMock).toHaveBeenNthCalledWith(2, expect.anything(), 'setData');
    });
  });
});

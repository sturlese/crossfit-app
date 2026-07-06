import { useState, useCallback, useMemo } from 'react';
import { UserSettings } from '../../repositories';
import { SupabaseUserRepository } from '../../repositories/implementations/SupabaseUserRepository';

export const useUserRepository = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Create repository instance only once with useMemo
  const userRepository = useMemo(() => new SupabaseUserRepository(), []);

  const getSettings = useCallback(async (userId: string): Promise<UserSettings | null> => {
    try {
      setIsLoading(true);
      setError(null);
      const settings = await userRepository.getSettings(userId);
      return settings;
    } catch (err: any) {
      setError(err.message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [userRepository]);

  const saveSettings = useCallback(async (userId: string, settings: Partial<UserSettings>): Promise<UserSettings | null> => {
    try {
      setIsLoading(true);
      setError(null);
      const savedSettings = await userRepository.saveSettings(userId, settings);
      return savedSettings;
    } catch (err: any) {
      setError(err.message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [userRepository]);

  const updateSettings = useCallback(async (userId: string, settings: Partial<UserSettings>): Promise<UserSettings | null> => {
    try {
      setIsLoading(true);
      setError(null);
      const updatedSettings = await userRepository.updateSettings(userId, settings);
      return updatedSettings;
    } catch (err: any) {
      setError(err.message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [userRepository]);

  const deleteSettings = useCallback(async (userId: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      setError(null);
      await userRepository.deleteSettings(userId);
      return true;
    } catch (err: any) {
      setError(err.message);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [userRepository]);

  return {
    isLoading,
    error,
    getSettings,
    saveSettings,
    updateSettings,
    deleteSettings,
  };
};
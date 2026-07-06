import { IUserRepository, UserSettings } from '../interfaces/IUserRepository';
import { supabase } from '../../services/supabase';
import { createLogger } from '../../services/logging';

const log = createLogger('UserRepository');

export class SupabaseUserRepository implements IUserRepository {
  async getSettings(userId: string): Promise<UserSettings | null> {
    try {
      const { data, error } = await supabase
        .from('user_settings')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return null;
        }
        throw new Error(`Failed to get user settings: ${error.message}`);
      }

      return data;
    } catch (error: any) {
      log.error('Error getting user settings:', error);
      throw error;
    }
  }

  async saveSettings(userId: string, settings: Partial<UserSettings>): Promise<UserSettings> {
    try {
      const settingsData: Record<string, unknown> = {
        user_id: userId,
        units_weight: settings.units_weight || 'kg',
        units_distance: settings.units_distance || 'km',
        sex: settings.sex,
        language: settings.language || 'en',
        excluded_equipment: settings.excluded_equipment || [],
        sensitive_zones: settings.sensitive_zones || [],
      };

      // Only include onboarding_completed if it is defined (backward compatibility)
      if (settings.onboarding_completed !== undefined) {
        settingsData.onboarding_completed = settings.onboarding_completed;
      }

      const { data, error } = await supabase
        .from('user_settings')
        .upsert(settingsData, { onConflict: 'user_id' })
        .select()
        .single();

      if (error) {
        throw new Error(`Failed to save user settings: ${error.message}`);
      }

      return data;
    } catch (error: any) {
      log.error('Error saving user settings:', error);
      throw error;
    }
  }

  async updateSettings(userId: string, settings: Partial<UserSettings>): Promise<UserSettings> {
    try {
      const { data, error } = await supabase
        .from('user_settings')
        .update(settings)
        .eq('user_id', userId)
        .select()
        .single();

      if (error) {
        throw new Error(`Failed to update user settings: ${error.message}`);
      }

      return data;
    } catch (error: any) {
      log.error('Error updating user settings:', error);
      throw error;
    }
  }

  async deleteSettings(userId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('user_settings')
        .delete()
        .eq('user_id', userId);

      if (error) {
        throw new Error(`Failed to delete user settings: ${error.message}`);
      }
    } catch (error: any) {
      log.error('Error deleting user settings:', error);
      throw error;
    }
  }
}
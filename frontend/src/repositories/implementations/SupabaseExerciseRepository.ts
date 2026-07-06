import { IExerciseRepository, ExerciseCatalogEntry, ExerciseFilters } from '../interfaces/IExerciseRepository';
import { ExerciseTag } from '../../types/wod';
import { supabase } from '../../services/supabase';
import { createLogger } from '../../services/logging';

const log = createLogger('ExerciseRepository');

export class SupabaseExerciseRepository implements IExerciseRepository {
  async getExerciseCatalog(filters?: ExerciseFilters): Promise<ExerciseCatalogEntry[]> {
    try {
      let query = supabase
        .from('exercise_catalog_view')
        .select('*');

      if (filters?.tag) {
        query = query.eq('tag', filters.tag);
      }

      if (filters?.sex) {
        query = query.or(`sex.is.null,sex.eq.${filters.sex}`);
      }

      if (filters?.active !== undefined) {
        query = query.eq('active', filters.active);
      }

      const { data, error } = await query;

      if (error) {
        throw new Error(`Failed to get exercise catalog: ${error.message}`);
      }

      let exercises = data || [];

      if (filters?.equipment?.length) {
        exercises = exercises.filter(ex => 
          !filters.equipment?.includes(ex.equipment)
        );
      }

      if (filters?.excludeZones?.length) {
        exercises = exercises.filter(ex => {
          if (!ex.affected_zones) return true;
          return !ex.affected_zones.some(zone => 
            filters.excludeZones?.includes(zone)
          );
        });
      }

      return exercises;
    } catch (error: any) {
      log.error('Error getting exercise catalog:', error);
      throw error;
    }
  }

  async getExerciseById(id: number): Promise<ExerciseCatalogEntry | null> {
    try {
      const { data, error } = await supabase
        .from('exercise_catalog_view')
        .select('*')
        .eq('exercise_id', id)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return null;
        }
        throw new Error(`Failed to get exercise: ${error.message}`);
      }

      return data;
    } catch (error: any) {
      log.error('Error getting exercise by ID:', error);
      throw error;
    }
  }

  async getExercisesByTag(tag: string): Promise<ExerciseCatalogEntry[]> {
    try {
      const { data, error } = await supabase
        .from('exercise_catalog_view')
        .select('*')
        .eq('tag', tag);

      if (error) {
        throw new Error(`Failed to get exercises by tag: ${error.message}`);
      }

      return data || [];
    } catch (error: any) {
      log.error('Error getting exercises by tag:', error);
      throw error;
    }
  }

  async getAvailableEquipment(): Promise<string[]> {
    try {
      const { data, error } = await supabase
        .from('exercise_catalog_view')
        .select('equipment')
        .not('equipment', 'is', null);

      if (error) {
        throw new Error(`Failed to get available equipment: ${error.message}`);
      }

      const equipment = new Set<string>();
      data?.forEach(item => {
        if (item.equipment) {
          equipment.add(item.equipment);
        }
      });

      return Array.from(equipment).sort();
    } catch (error: any) {
      log.error('Error getting available equipment:', error);
      throw error;
    }
  }

  async getAvailableTags(): Promise<ExerciseTag[]> {
    try {
      const { data, error } = await supabase
        .from('exercise_catalog_view')
        .select('tag')
        .not('tag', 'is', null);

      if (error) {
        throw new Error(`Failed to get available tags: ${error.message}`);
      }

      const tags = new Set<ExerciseTag>();
      data?.forEach(item => {
        if (item.tag) {
          tags.add(item.tag as ExerciseTag);
        }
      });

      return Array.from(tags).sort();
    } catch (error: any) {
      log.error('Error getting available tags:', error);
      throw error;
    }
  }
}
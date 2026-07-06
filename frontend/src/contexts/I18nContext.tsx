import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSettings } from './SettingsContext';
import { defaultLanguage, supportedLanguages, languageLabels } from '../locales';
import { Colors } from '../components/design-system';
import { createLogger } from '../services/logging';
import '../i18n/config';

const log = createLogger('I18n');

// Constants for I18n timing
const I18N_CONSTANTS = {
  SAFETY_TIMEOUT: 3000, // ms before marking as ready if loading takes too long
} as const;

interface I18nContextType {
  currentLanguage: string;
  changeLanguage: (language: string) => Promise<void>;
  t: (key: string, options?: any) => string;
  supportedLanguages: string[];
  languageLabels: Record<string, string>;
  isChangingLanguage: boolean;
  isReady: boolean;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { i18n, t } = useTranslation();
  const { settings, updateSettings, loading: settingsLoading } = useSettings();
  const [isChangingLanguage, setIsChangingLanguage] = useState(false);
  const [isReady, setIsReady] = useState(false);

  // Safety timeout to prevent infinite loading
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (!isReady) {
        log.warn('I18n taking too long, marking as ready');
        setIsReady(true);
      }
    }, I18N_CONSTANTS.SAFETY_TIMEOUT);

    return () => clearTimeout(timeout);
  }, [isReady]);

  // Always define the callback to maintain hook order
  const changeLanguage = useCallback(async (language: string) => {
    if (!supportedLanguages.includes(language)) {
      log.warn(`Language ${language} is not supported`);
      return;
    }

    if (language === i18n.language) {
      return;
    }

    setIsChangingLanguage(true);
    
    try {
      await i18n.changeLanguage(language);
      await updateSettings({ language: language as 'en' | 'es' | 'pt' | 'it' | 'fr' });
    } catch (error) {
      log.error('Error changing language:', error);
    } finally {
      setIsChangingLanguage(false);
    }
  }, [i18n, updateSettings]);

  // Initialize language from settings
  useEffect(() => {
    const initLanguage = async () => {
      // Don't proceed if we're still loading settings or i18n isn't ready
      if (settingsLoading || !i18n.isInitialized || isChangingLanguage) {
        return;
      }

      const targetLanguage = settings.language || defaultLanguage;

      if (i18n.language !== targetLanguage) {
        log.info(`Changing language from ${i18n.language} to ${targetLanguage}`);
        setIsChangingLanguage(true);
        try {
          await i18n.changeLanguage(targetLanguage);
          log.info(`Language changed to: ${targetLanguage}`);
          setIsReady(true);
        } catch (error) {
          log.error('Error changing language:', error);
          // Mark as ready even if language change fails to prevent infinite loading
          setIsReady(true);
        } finally {
          setIsChangingLanguage(false);
        }
      } else {
        log.info(`I18n ready with correct language: ${i18n.language}`);
        setIsReady(true);
      }
    };

    initLanguage();
  }, [settings.language, settingsLoading, i18n.isInitialized, isChangingLanguage]);

  const contextValue = useMemo(() => ({
    currentLanguage: i18n.language,
    changeLanguage,
    t,
    supportedLanguages,
    languageLabels,
    isChangingLanguage,
    isReady,
  }), [i18n.language, changeLanguage, t, isChangingLanguage, isReady]);

  // Show loading spinner until language is ready
  if (!isReady) {
    return (
      <View style={{ 
        flex: 1, 
        justifyContent: 'center', 
        alignItems: 'center', 
        backgroundColor: Colors.background.primary 
      }}>
        <ActivityIndicator size="large" color={Colors.primary.main} />
      </View>
    );
  }

  return (
    <I18nContext.Provider value={contextValue}>
      {children}
    </I18nContext.Provider>
  );
};

export const useI18n = () => {
  const context = useContext(I18nContext);
  if (context === undefined) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return context;
};
import React, { createContext, useContext, useState } from 'react';
import { createLogger } from '../services/logging';

const log = createLogger('Loader');

type LoaderContextType = {
  showLoader: () => void;
  hideLoader: () => void;
  loaderVisible: boolean;
};

const LoaderContext = createContext<LoaderContextType>({
  showLoader: () => {},
  hideLoader: () => {},
  loaderVisible: false,
});

export const useGlobalLoader = () => {
  const context = useContext(LoaderContext);
  if (!context) {
    log.warn('useGlobalLoader must be used within a LoaderProvider');
    return {
      showLoader: () => {},
      hideLoader: () => {},
      loaderVisible: false,
    };
  }
  return context;
};

export const LoaderProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [loaderVisible, setLoaderVisible] = useState(false);
  const showLoader = () => setLoaderVisible(true);
  const hideLoader = () => setLoaderVisible(false);

  return (
    <LoaderContext.Provider value={{ showLoader, hideLoader, loaderVisible }}>
      {children}
    </LoaderContext.Provider>
  );
}; 
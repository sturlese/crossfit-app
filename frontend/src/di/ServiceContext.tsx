import React, { createContext, ReactNode } from 'react';
import { IServiceContainer, serviceContainer } from './ServiceContainer';
import { AuthServiceProvider } from './providers/AuthServiceProvider';
import { DatabaseProvider } from './providers/DatabaseProvider';
import { WodServiceProvider } from './providers/WodServiceProvider';
import { AnalyticsServiceProvider } from './providers/AnalyticsServiceProvider';
import { AnalyticsInitializer } from '../services/analytics';
import { createLogger } from '../services/logging';

const log = createLogger('ServiceContext');

export const ServiceContext = createContext<IServiceContainer | null>(null);

interface ServiceProviderProps {
  children: ReactNode;
}

// Ensure services are initialized before any component mounts
let servicesInitialized = false;

function initializeServices() {
  if (!servicesInitialized) {
    try {
      AuthServiceProvider.register();
      DatabaseProvider.register();
      WodServiceProvider.register();
      AnalyticsServiceProvider.register();

      // Initialize analytics after service registration
      AnalyticsInitializer.initialize();

      servicesInitialized = true;
      log.info('Services initialized successfully');
    } catch (error) {
      log.error('Failed to initialize services:', error);
      throw error;
    }
  }
}

// Initialize immediately
initializeServices();

export const ServiceProvider: React.FC<ServiceProviderProps> = ({ children }) => {
  // Ensure services are initialized before rendering children
  if (!servicesInitialized) {
    initializeServices();
  }

  return (
    <ServiceContext.Provider value={serviceContainer}>
      {children}
    </ServiceContext.Provider>
  );
};
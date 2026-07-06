import { useContext } from 'react';
import { ServiceContext } from '../ServiceContext';
import { ServiceType } from '../ServiceContainer';

export const useService = <T>(type: ServiceType): T => {
  const container = useContext(ServiceContext);
  
  if (!container) {
    throw new Error('useService must be used within a ServiceProvider');
  }

  return container.get<T>(type);
};
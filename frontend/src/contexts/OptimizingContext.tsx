import React, { createContext, useContext, useState, ReactNode } from 'react';

interface OptimizingContextType {
  isOptimizing: boolean;
  setIsOptimizing: (optimizing: boolean) => void;
}

const OptimizingContext = createContext<OptimizingContextType | undefined>(undefined);

export const useOptimizing = () => {
  const context = useContext(OptimizingContext);
  if (context === undefined) {
    throw new Error('useOptimizing must be used within an OptimizingProvider');
  }
  return context;
};

interface OptimizingProviderProps {
  children: ReactNode;
}

export const OptimizingProvider: React.FC<OptimizingProviderProps> = ({ children }) => {
  const [isOptimizing, setIsOptimizing] = useState(false);

  return (
    <OptimizingContext.Provider value={{ isOptimizing, setIsOptimizing }}>
      {children}
    </OptimizingContext.Provider>
  );
}; 
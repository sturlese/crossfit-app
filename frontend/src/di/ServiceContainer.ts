export type ServiceType = 
  | 'auth'
  | 'userRepository'
  | 'workoutRepository' 
  | 'exerciseRepository'
  | 'wodGenerator'
  | 'wodOptimizer'
  | 'analytics';

export interface IServiceContainer {
  register<T>(type: ServiceType, factory: () => T): void;
  get<T>(type: ServiceType): T;
  has(type: ServiceType): boolean;
  override<T>(type: ServiceType, instance: T): void;
  clear(): void;
}

export class ServiceContainer implements IServiceContainer {
  private services = new Map<ServiceType, unknown>();
  private factories = new Map<ServiceType, () => unknown>();

  register<T>(type: ServiceType, factory: () => T): void {
    this.factories.set(type, factory);
    this.services.delete(type);
  }

  /** Returns the service, lazily instantiating and caching it on first access. */
  get<T>(type: ServiceType): T {
    if (this.services.has(type)) {
      return this.services.get(type) as T;
    }

    const factory = this.factories.get(type);
    if (!factory) {
      throw new Error(`Service ${type} not registered. Make sure to register it first.`);
    }

    const instance = factory();
    this.services.set(type, instance);
    return instance as T;
  }

  has(type: ServiceType): boolean {
    return this.factories.has(type);
  }

  override<T>(type: ServiceType, instance: T): void {
    this.services.set(type, instance);
  }

  clear(): void {
    this.services.clear();
    this.factories.clear();
  }
}

export const serviceContainer = new ServiceContainer();
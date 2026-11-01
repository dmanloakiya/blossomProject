// src/services/registry.ts

import type { BlossomService, ServiceRegistry } from "@/types";

class Registry implements ServiceRegistry {
  private services = new Map<string, BlossomService>();
  private initialized = new Set<string>();

  /**
   * Register a service.
   * Example: registry.register(speechService)
   */
  register<T extends BlossomService>(service: T): void {
    if (this.services.has(service.name)) {
      console.warn(`[Blossom] Service "${service.name}" is already registered. Overwriting.`);
    }
    this.services.set(service.name, service);
  }

  /**
   * Get a service by name.
   * Returns undefined if it doesn't exist.
   */
  get<T extends BlossomService>(name: string): T | undefined {
    const service = this.services.get(name) as T | undefined;

    // Lazy init: call init() the first time the service is requested
    if (service?.init && !this.initialized.has(name)) {
      this.initialized.add(name);
      // We don't await here so the API stays simple.
      // Services that need async init can handle it themselves.
      Promise.resolve(service.init()).catch((err) => {
        console.error(`[Blossom] Failed to init service "${name}":`, err);
      });
    }

    return service;
  }

  /** Check if a service exists */
  has(name: string): boolean {
    return this.services.has(name);
  }

  /** List all registered service names */
  list(): string[] {
    return Array.from(this.services.keys());
  }
}

/** The single shared registry for the whole app */
export const registry = new Registry();
import { ConfigService, IConfigService } from "./configService";
import { DatabaseService, IDatabaseService } from "./databaseService";
import { ILoggerService, LoggerService } from "./loggerService";
import { IN8nService, N8nService } from "./n8nService";

export class Container {
  private static instance: Container;
  private services: Map<string, unknown> = new Map();

  private constructor() {
    // Empty constructor for singleton
  }

  public static getInstance(): Container {
    if (!Container.instance) {
      Container.instance = new Container();
    }
    return Container.instance;
  }

  public register<T>(name: string, service: T): void {
    this.services.set(name, service);
  }

  public resolve<T>(name: string): T {
    const service = this.services.get(name);
    if (!service) {
      throw new Error(`Service ${name} not found in container.`);
    }
    return service as T;
  }

  public clear(): void {
    this.services.clear();
  }

  static initialize(): void {
    const container = Container.getInstance();

    const configService = ConfigService.getInstance();
    container.register<IConfigService>("IConfigService", configService);

    const loggerService = LoggerService.getInstance();
    container.register<ILoggerService>("ILoggerService", loggerService);

    const databaseService = DatabaseService.getInstance();
    container.register<IDatabaseService>("IDatabaseService", databaseService);

    const n8nService = N8nService.getInstance();
    container.register<IN8nService>("IN8nService", n8nService);
  }

  static getConfigService(): IConfigService {
    const container = Container.getInstance();
    return container.resolve<IConfigService>("IConfigService");
  }

  static getLoggerService(): ILoggerService {
    const container = Container.getInstance();
    return container.resolve<ILoggerService>("ILoggerService");
  }

  static getDatabaseService(): IDatabaseService {
    const container = Container.getInstance();
    return container.resolve<IDatabaseService>("IDatabaseService");
  }

  static getN8nService(): IN8nService {
    const container = Container.getInstance();
    return container.resolve<IN8nService>("IN8nService");
  }
}

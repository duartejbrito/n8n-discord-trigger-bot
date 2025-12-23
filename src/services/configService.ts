import dotenv from "dotenv";
import { expand } from "dotenv-expand";

export interface IConfigService {
  get(key: string): string | undefined;
  getRequired(key: string): string;

  getDiscordToken(): string;
  getDiscordClientId(): string;
  getDatabaseUrl(): string;
}

export class ConfigService implements IConfigService {
  private static instance: IConfigService;

  private constructor() {
    // Private constructor for singleton
    expand(dotenv.config());
  }

  public static getInstance(): IConfigService {
    if (!ConfigService.instance) {
      ConfigService.instance = new ConfigService();
    }
    return ConfigService.instance;
  }

  get(key: string): string | undefined {
    return process.env[key];
  }

  getRequired(key: string): string {
    const value = process.env[key];
    if (!value) {
      throw new Error(`Required environment variable ${key} is not set`);
    }
    return value;
  }

  getDiscordToken(): string {
    return this.getRequired("DISCORD_TOKEN");
  }

  getDiscordClientId(): string {
    return this.getRequired("DISCORD_CLIENT_ID");
  }

  getDatabaseUrl(): string {
    return this.getRequired("DATABASE_URL");
  }
}

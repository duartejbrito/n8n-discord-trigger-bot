import { Sequelize } from "sequelize";
import { Container } from "./container";
import { GuildModel } from "../models/guildModel";
import { ServerAdminModel } from "../models/serverAdminModel";
import { ChannelWebhookModel } from "../models/channelWebhookModel";
import { ILoggerService } from "./loggerService";

export interface IDatabaseService {
  db: Sequelize;
  initModels(): Promise<void>;
  storeGuild(
    guildId: string,
    guildName: string,
    userId: string,
    userName?: string | null
  ): Promise<void>;
  setChannelWebhook(
    channelId: string,
    webhookUrl: string,
    guildId: string,
    userId: string,
    userName?: string | null
  ): Promise<void>;
  removeChannelWebhook(channelId: string): Promise<boolean>;
  getChannelWebhook(channelId: string): Promise<ChannelWebhookModel | null>;
  getGuildWebhooks(guildId: string): Promise<ChannelWebhookModel[]>;
  getStats(): Promise<{
    totalGuilds: number;
    totalChannelWebhooks: number;
  }>;
  toggleBotMessages(channelId: string): Promise<boolean>;
}

export class DatabaseService implements IDatabaseService {
  private static instance: IDatabaseService;
  private loggerService: ILoggerService;
  public db: Sequelize;

  private constructor() {
    // Private constructor for singleton
    const configService = Container.getConfigService();
    this.loggerService = Container.getLoggerService();
    this.db = new Sequelize(configService.getDatabaseUrl(), {
      // benchmark: true,
      // logging: (sql: string, timing?: number) =>
      //   this.loggerService.debug(
      //     `DB Query: ${sql} ${timing ? `(${timing} ms)` : ""}`
      //   ),
      logging: false,
    });
  }

  public static getInstance(): IDatabaseService {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new DatabaseService();
    }
    return DatabaseService.instance;
  }

  public async initModels(): Promise<void> {
    GuildModel.initialize(this.db);
    ServerAdminModel.initialize(this.db);
    ChannelWebhookModel.initialize(this.db);

    await this.db.sync({ alter: true });
  }

  private async handleServerAdmin(
    userId: string,
    userName: string | null = null
  ): Promise<void> {
    if (userName) {
      const [serverAdmin, created] = await ServerAdminModel.findOrCreate({
        where: { userId },
        defaults: {
          userId,
          userName,
          displayName: null,
          firstSeenAt: new Date(),
          lastSeenAt: new Date(),
          interactionsCount: 1,
        },
      });

      if (!created) {
        serverAdmin.lastSeenAt = new Date();
        serverAdmin.interactionsCount += 1;
        await serverAdmin.save();
        this.loggerService.info(`👤 Admin updated: ${userName} (${userId})`);
      } else {
        this.loggerService.info(`👤 New admin added: ${userName} (${userId})`);
      }
    }
  }

  public async storeGuild(
    guildId: string,
    guildName: string,
    userId: string,
    userName: string | null = null
  ): Promise<void> {
    await this.handleServerAdmin(userId, userName);

    const [guild, created] = await GuildModel.findOrCreate({
      where: { id: guildId },
      defaults: {
        id: guildId,
        name: guildName,
        addedByUserId: userId,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });

    if (!created) {
      guild.name = guildName;
      guild.updatedAt = new Date();
      await guild.save();
      this.loggerService.info(`🏰 Server updated: ${guildName} (${guildId})`);
    } else {
      this.loggerService.info(`🏰 New server added: ${guildName} (${guildId})`);
    }
  }

  public async setChannelWebhook(
    channelId: string,
    webhookUrl: string,
    guildId: string,
    userId: string,
    userName: string | null = null
  ): Promise<void> {
    await this.handleServerAdmin(userId, userName);

    const [channelWebhook, created] = await ChannelWebhookModel.findOrCreate({
      where: { channelId },
      defaults: {
        channelId,
        webhookUrl,
        guildId,
        sendBotMessages: false,
        failuresCount: 0,
        lastFailureAt: null,
        isActive: true,
        disableReason: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });

    if (!created) {
      channelWebhook.webhookUrl = webhookUrl;
      channelWebhook.guildId = guildId;
      channelWebhook.sendBotMessages = false;
      channelWebhook.failuresCount = 0;
      channelWebhook.lastFailureAt = null;
      channelWebhook.isActive = true;
      channelWebhook.disableReason = null;
      channelWebhook.updatedAt = new Date();
      await channelWebhook.save();
      this.loggerService.info(`🔗 Webhook updated for channel: ${channelId}`);
    } else {
      this.loggerService.info(`🔗 New webhook added for channel: ${channelId}`);
    }
  }

  public async removeChannelWebhook(channelId: string): Promise<boolean> {
    const deletedCount = await ChannelWebhookModel.destroy({
      where: { channelId },
    });
    if (deletedCount > 0) {
      this.loggerService.info(`🔗 Webhook removed for channel: ${channelId}`);
    } else {
      this.loggerService.warn(`⚠️ No webhook found for channel: ${channelId}`);
    }
    return deletedCount > 0;
  }

  public async getChannelWebhook(
    channelId: string
  ): Promise<ChannelWebhookModel | null> {
    return ChannelWebhookModel.findOne({ where: { channelId } });
  }

  public async getGuildWebhooks(
    guildId: string
  ): Promise<ChannelWebhookModel[]> {
    return ChannelWebhookModel.findAll({ where: { guildId } });
  }

  public async getStats(): Promise<{
    totalGuilds: number;
    totalChannelWebhooks: number;
  }> {
    const totalGuilds = await GuildModel.count();
    const totalChannelWebhooks = await ChannelWebhookModel.count();
    return { totalGuilds, totalChannelWebhooks };
  }

  public async toggleBotMessages(channelId: string): Promise<boolean> {
    const channelWebhook = await ChannelWebhookModel.findOne({
      where: { channelId },
    });
    if (channelWebhook) {
      channelWebhook.sendBotMessages = !channelWebhook.sendBotMessages;
      channelWebhook.updatedAt = new Date();
      await channelWebhook.save();
      this.loggerService.info(
        `🤖 Bot messages toggled for channel: ${channelId} to ${channelWebhook.sendBotMessages}`
      );
    } else {
      this.loggerService.warn(
        `⚠️ No webhook found for channel: ${channelId} to toggle bot messages`
      );
    }

    return channelWebhook?.sendBotMessages || false;
  }
}

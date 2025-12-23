import { DataTypes, InferAttributes, Model, Sequelize } from "sequelize";

export class ChannelWebhookModel extends Model<
  InferAttributes<ChannelWebhookModel>
> {
  declare channelId: string;
  declare webhookUrl: string;
  declare guildId: string;
  declare sendBotMessages: boolean;
  declare failuresCount: number;
  declare lastFailureAt: Date | null;
  declare isActive: boolean;
  declare disableReason: string | null;
  declare createdAt: Date;
  declare updatedAt: Date;

  static initialize(sequelize: Sequelize): typeof ChannelWebhookModel {
    ChannelWebhookModel.init(
      {
        channelId: {
          type: DataTypes.STRING,
          primaryKey: true,
        },
        webhookUrl: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        guildId: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        sendBotMessages: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        failuresCount: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 0,
        },
        lastFailureAt: {
          type: DataTypes.DATE,
          allowNull: true,
          defaultValue: null,
        },
        isActive: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: true,
        },
        disableReason: {
          type: DataTypes.STRING,
          allowNull: true,
          defaultValue: null,
        },
        createdAt: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        updatedAt: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
      },
      {
        sequelize,
        tableName: "channel_webhooks",
        timestamps: true,
      }
    );

    return ChannelWebhookModel;
  }
}

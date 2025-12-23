import { DataTypes, InferAttributes, Model, Sequelize } from "sequelize";

export class ServerAdminModel extends Model<InferAttributes<ServerAdminModel>> {
  declare userId: string;
  declare userName: string;
  declare displayName?: string | null;
  declare firstSeenAt: Date;
  declare lastSeenAt: Date;
  declare interactionsCount: number;

  static initialize(sequelize: Sequelize): typeof ServerAdminModel {
    ServerAdminModel.init(
      {
        userId: {
          type: DataTypes.STRING,
          primaryKey: true,
        },
        userName: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        displayName: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        firstSeenAt: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        lastSeenAt: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        interactionsCount: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 1,
        },
      },
      {
        sequelize,
        tableName: "server_admins",
        timestamps: false,
      }
    );

    return ServerAdminModel;
  }
}

import { DataTypes, InferAttributes, Model, Sequelize } from "sequelize";

export class GuildModel extends Model<InferAttributes<GuildModel>> {
  declare id: string;
  declare name: string;
  declare addedByUserId: string;
  declare createdAt: Date;
  declare updatedAt: Date;

  static initialize(sequelize: Sequelize): typeof GuildModel {
    GuildModel.init(
      {
        id: {
          type: DataTypes.STRING,
          primaryKey: true,
        },
        name: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        addedByUserId: {
          type: DataTypes.STRING,
          allowNull: false,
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
        tableName: "guilds",
        timestamps: true,
      }
    );

    return GuildModel;
  }
}

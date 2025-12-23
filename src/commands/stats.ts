import {
  ChatInputCommandInteraction,
  Colors,
  EmbedBuilder,
  InteractionContextType,
  MessageFlags,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from "discord.js";
import { Container } from "../services/container";

export const name = "stats";

export const data = new SlashCommandBuilder()
  .setName(name)
  .setDescription("Show bot statistics")
  .setContexts([InteractionContextType.Guild])
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator);

export async function execute(interaction: ChatInputCommandInteraction) {
  try {
    const databaseService = Container.getDatabaseService();
    const stats = await databaseService.getStats();

    const embed = new EmbedBuilder()
      .setTitle("📊 Bot Statistics")
      .setColor(Colors.Blue)
      .addFields(
        { name: "Total Servers", value: `${stats.totalGuilds}`, inline: true },
        {
          name: "Total Channel Webhooks",
          value: `${stats.totalChannelWebhooks}`,
          inline: true,
        }
      );

    await interaction.reply({ embeds: [embed], ephemeral: true });
  } catch (error) {
    const loggerService = Container.getLoggerService();
    loggerService.error("Error fetching bot statistics:", { error });
    await interaction.reply({
      content:
        "❌ An error occurred while fetching the bot statistics. Please try again later.",
      flags: MessageFlags.Ephemeral,
    });
  }
}

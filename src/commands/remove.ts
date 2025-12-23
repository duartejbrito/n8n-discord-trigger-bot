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

export const name = "remove";

export const data = new SlashCommandBuilder()
  .setName(name)
  .setDescription("Remove n8n webhook from this channel")
  .setContexts([InteractionContextType.Guild])
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels);

export async function execute(interaction: ChatInputCommandInteraction) {
  const channelId = interaction.channelId;

  try {
    const databaseService = Container.getDatabaseService();
    const removed = await databaseService.removeChannelWebhook(channelId);
    if (removed) {
      const embed = new EmbedBuilder()
        .setTitle("🗑️ Webhook Removed")
        .setDescription(`Successfully removed n8n webhook from <#${channelId}>`)
        .setColor(Colors.Red)
        .setTimestamp();

      await interaction.reply({
        embeds: [embed],
        flags: MessageFlags.Ephemeral,
      });
    } else {
      await interaction.reply({
        content: "❌ No webhook found for this channel.",
        flags: MessageFlags.Ephemeral,
      });
    }
  } catch (error) {
    const loggerService = Container.getLoggerService();
    loggerService.error(`Error removing webhook for channel ${channelId}:`, {
      error,
    });
    await interaction.reply({
      content:
        "❌ An error occurred while removing the webhook. Please try again later.",
      flags: MessageFlags.Ephemeral,
    });
  }
}

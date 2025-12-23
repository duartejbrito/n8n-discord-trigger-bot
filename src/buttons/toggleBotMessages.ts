import { ButtonInteraction, MessageFlags } from "discord.js";
import { Container } from "../services/container";

export const name = "toggleBotMessages";

export function validateCustomId(customId: string): boolean {
  const parts = customId.split("-");
  return parts.length === 2 && parts[0] === name && parts[1].length > 0;
}

export async function execute(
  interaction: ButtonInteraction,
  customId: string
) {
  const [, channelId] = customId.split("-");

  try {
    const databaseService = Container.getDatabaseService();
    const result = await databaseService.toggleBotMessages(channelId);

    if (result !== null) {
      await interaction.reply({
        content: result
          ? "🤖 Bot messages are now **enabled** for this channel!"
          : "🚫 Bot messages are now **disabled** for this channel!",
        flags: MessageFlags.Ephemeral,
      });
    }
  } catch (error) {
    const loggerService = Container.getLoggerService();
    loggerService.error("Error toggling bot messages.", { error, channelId });
    await interaction.reply({
      content: "❌ Failed to toggle bot messages setting. Please try again.",
      flags: MessageFlags.Ephemeral,
    });
  }
}

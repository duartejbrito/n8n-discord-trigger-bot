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

export const name = "ping";

export const data = new SlashCommandBuilder()
  .setName(name)
  .setDescription("Replies with Pong!")
  .setContexts([InteractionContextType.Guild])
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator);

export async function execute(interaction: ChatInputCommandInteraction) {
  const loggerService = Container.getLoggerService();

  loggerService.info("Executing ping command", {
    GuildId: interaction.guildId,
    UserId: interaction.user.id,
  });

  const embed = new EmbedBuilder()
    .setTitle("🏓 Pong!")
    .setDescription("Bot is responsive and working correctly")
    .setColor(Colors.Green)
    .setTimestamp();

  return interaction.reply({
    embeds: [embed],
    flags: MessageFlags.Ephemeral,
  });
}

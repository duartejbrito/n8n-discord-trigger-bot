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

export const name = "list";

export const data = new SlashCommandBuilder()
  .setName(name)
  .setDescription("List all webhooks in this server")
  .setContexts([InteractionContextType.Guild])
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels);

export async function execute(interaction: ChatInputCommandInteraction) {
  const guildId = interaction.guildId;

  try {
    const databaseService = Container.getDatabaseService();
    const webhooks = await databaseService.getGuildWebhooks(guildId!);

    if (webhooks.length === 0) {
      await interaction.reply({
        content: "❌ No webhooks found in this server.",
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    const embed = new EmbedBuilder()
      .setTitle("📋 Configured Webhooks")
      .setDescription(`Found ${webhooks.length} webhook(s) in this server`)
      .setColor(Colors.Blue)
      .setTimestamp();

    webhooks.forEach((webhook, index) => {
      const statusEmoji = webhook.isActive ? "✅" : "❌";
      const botMessagesEmoji = webhook.sendBotMessages ? " 🤖" : "";
      const warningText =
        webhook.failuresCount > 0
          ? ` (⚠️ ${webhook.failuresCount} failures)`
          : "";

      embed.addFields({
        name: `${statusEmoji} Channel ${
          index + 1
        }${botMessagesEmoji}${warningText}`,
        value: `<#${webhook.channelId}>\n${webhook.webhookUrl}`,
        inline: false,
      });
    });

    await interaction.reply({
      embeds: [embed],
      flags: MessageFlags.Ephemeral,
    });
  } catch (error) {}
}

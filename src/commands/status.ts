import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChatInputCommandInteraction,
  Colors,
  EmbedBuilder,
  InteractionContextType,
  MessageFlags,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from "discord.js";
import { Container } from "../services/container";
import { buttons } from "../buttons";

export const name = "status";

export const data = new SlashCommandBuilder()
  .setName(name)
  .setDescription("Show webhook status for this channel")
  .setContexts([InteractionContextType.Guild])
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels);

export async function execute(interaction: ChatInputCommandInteraction) {
  const channelId = interaction.channelId;

  try {
    const databaseService = Container.getDatabaseService();
    const webhook = await databaseService.getChannelWebhook(channelId);

    const embed = new EmbedBuilder()
      .setTitle("📊 Channel Status")
      .setColor(webhook?.isActive ? Colors.Green : Colors.Red)
      .setDescription(`Status for <#${channelId}>`)
      .addFields({
        name: "Status",
        value: webhook?.isActive ? "🟢 Active" : "🔴 Inactive",
        inline: true,
      })
      .setTimestamp();

    if (webhook) {
      embed.addFields(
        {
          name: "Webhook URL",
          value: `\`${webhook.webhookUrl}\``,
          inline: false,
        },
        {
          name: "Bot Messages",
          value: webhook.sendBotMessages ? "🤖 Enabled" : "🚫 Disabled",
          inline: true,
        }
      );

      if (webhook.failuresCount > 0) {
        embed.addFields({
          name: "Warning",
          value: `⚠️ ${webhook.failuresCount} failure(s) detected`,
          inline: true,
        });
      }

      const toggleButton = new ButtonBuilder()
        .setCustomId(`${buttons.toggleBotMessages.name}-${channelId}`)
        .setLabel(
          webhook.sendBotMessages
            ? "Disable Bot Messages"
            : "Enable Bot Messages"
        )
        .setStyle(
          webhook.sendBotMessages ? ButtonStyle.Danger : ButtonStyle.Success
        )
        .setEmoji(webhook.sendBotMessages ? "🚫" : "🤖");

      const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
        toggleButton
      );

      await interaction.reply({
        embeds: [embed],
        components: [row],
        flags: MessageFlags.Ephemeral,
      });
    } else {
      await interaction.reply({
        embeds: [embed],
        flags: MessageFlags.Ephemeral,
      });
      return;
    }
  } catch (error) {
    const loggerService = Container.getLoggerService();
    loggerService.error(
      `Error fetching webhook status for channel ${channelId}:`,
      {
        error,
      }
    );
    await interaction.reply({
      content:
        "❌ An error occurred while fetching the webhook status. Please try again later.",
      flags: MessageFlags.Ephemeral,
    });
  }
}

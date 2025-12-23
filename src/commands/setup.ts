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
import axios from "axios";

export const name = "setup";

export const data = new SlashCommandBuilder()
  .setName(name)
  .setDescription("Set up n8n webhook for this channel")
  .addStringOption((option) =>
    option
      .setName("webhook-url")
      .setDescription("The n8n webhook URL for this channel")
      .setRequired(true)
  )
  .setContexts([InteractionContextType.Guild])
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels);

export async function execute(interaction: ChatInputCommandInteraction) {
  const loggerService = Container.getLoggerService();
  try {
    const webhookUrl = interaction.options.getString("webhook-url", true);
    const channelId = interaction.channelId;
    const guildId = interaction.guildId;

    if (!webhookUrl.startsWith("https://")) {
      await interaction.reply({
        content: "❌ Invalid webhook URL. Please provide a valid HTTPS URL.",
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    await interaction.reply({
      content: "⏳ Testing webhook connection and setting up...",
      flags: MessageFlags.Ephemeral,
    });

    try {
      const testPayload = {
        eventType: "testWebhook",
        message:
          "This is a test from your Discord bot setup. If you see this, your webhook is working!",
      };

      const response = await axios.post(webhookUrl, testPayload, {
        timeout: 3000,
      });

      if (response.status < 200 || response.status >= 300) {
        throw new Error(`Received non-success status code: ${response.status}`);
      }
    } catch (error) {
      let errorMsg =
        "❌ Failed to reach the webhook URL. Please check that your n8n webhook is online and publicly accessible.";
      if (axios.isAxiosError(error) && error.response) {
        errorMsg += `\nStatus: ${error.response.status}`;
      } else if (axios.isAxiosError(error) && error.code === "ECONNABORTED") {
        errorMsg += "\nRequest timed out.";
      } else if (error instanceof Error) {
        errorMsg += `\nError: ${error.message}`;
      }
      await interaction.editReply({ content: errorMsg });
      return;
    }

    try {
      const userId = interaction.user.id;
      const username = interaction.user.tag;

      const databaseService = Container.getDatabaseService();

      await databaseService.setChannelWebhook(
        channelId!,
        webhookUrl,
        guildId!,
        userId,
        username
      );

      await databaseService.storeGuild(
        guildId!,
        interaction.guild!.name,
        userId,
        username
      );

      const embed = new EmbedBuilder()
        .setTitle("✅ Webhook Setup Successful")
        .setDescription(
          "The webhook has been successfully set up for this channel."
        )
        .addFields(
          { name: "Channel", value: `<#${channelId!}>`, inline: true },
          { name: "Webhook URL", value: webhookUrl, inline: false },
          {
            name: "Bot Messages",
            value: "🚫 Disabled (use `/status` to enable)",
            inline: true,
          }
        )
        .setColor(Colors.Green);

      await interaction.editReply({ embeds: [embed] });
    } catch (error) {}
  } catch (error) {
    loggerService.error("Error executing setup command", { error });
    throw error;
  }
}

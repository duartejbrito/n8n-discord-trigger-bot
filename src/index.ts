import {
  Client,
  Events,
  GatewayIntentBits,
  MessageFlags,
  Partials,
  REST,
  Routes,
} from "discord.js";
import { Container } from "./services/container";
import { commands, commandsData } from "./commands";
import { buttons } from "./buttons";

export const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.GuildMessageTyping,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildEmojisAndStickers,
    GatewayIntentBits.GuildIntegrations,
    GatewayIntentBits.GuildWebhooks,
    GatewayIntentBits.GuildInvites,
    GatewayIntentBits.GuildScheduledEvents,
    GatewayIntentBits.AutoModerationConfiguration,
    GatewayIntentBits.AutoModerationExecution,
  ],
  partials: [
    Partials.Channel,
    Partials.Message,
    Partials.Reaction,
    Partials.ThreadMember,
    Partials.User,
  ],
});

async function registerCommands() {
  const loggerService = Container.getLoggerService();

  try {
    const configService = Container.getConfigService();
    loggerService.info("=== SLASH COMMAND REGISTRATION ===");
    loggerService.info("Discord Client ID:", {
      ClientId: configService.getDiscordClientId(),
    });
    loggerService.info("Discord Token Exists:", {
      TokenExists: !!configService.getDiscordToken(),
    });

    const rest = new REST({ version: "10" }).setToken(
      configService.getDiscordToken()
    );

    loggerService.info("Starting refresh of application (slash) commands.");
    loggerService.info("Commands to register:", {
      Commands: commandsData.map((cmd) => cmd.name),
    });

    const response = await rest.put(
      Routes.applicationCommands(configService.getDiscordClientId()),
      { body: commandsData }
    );

    loggerService.info("Successfully registered application (slash) commands.");
    loggerService.info("Registered Commands:", {
      Response: (response as any[]).map((cmd: { name: any }) => cmd.name),
    });
    loggerService.info("=== END SLASH COMMAND REGISTRATION ===");
  } catch (error) {
    loggerService.error("Error registering application (slash) commands.", {
      error,
    });
  }
}

client.once(Events.ClientReady, async () => {
  const loggerService = Container.getLoggerService();
  loggerService.info("Discord bot is ready! 🤖", {
    DisplayName: client.user!.displayName,
    Tag: client.user!.tag,
  });

  await registerCommands();
});

client.on(Events.InteractionCreate, async (interaction) => {
  const loggerService = Container.getLoggerService();

  if (interaction.isButton()) {
    try {
      for (const buttonKey in buttons) {
        const button = buttons[buttonKey as keyof typeof buttons];
        if (button.validateCustomId(interaction.customId)) {
          await button.execute(interaction, interaction.customId);
          break;
        }
      }
    } catch (error) {
      loggerService.error("Error executing button interaction.", {
        error,
        customId: interaction.customId,
      });
      await interaction.reply({
        content: "There was an error while executing this button action!",
        flags: MessageFlags.Ephemeral,
      });
    }
  }

  if (!interaction.isChatInputCommand()) return;

  const { commandName } = interaction;

  try {
    if (commands[commandName as keyof typeof commands]) {
      await commands[commandName as keyof typeof commands].execute(interaction);
    }
  } catch (error) {
    loggerService.error("Error executing command.", { error, commandName });
    await interaction.reply({
      content: "There was an error while executing this command!",
      flags: MessageFlags.Ephemeral,
    });
  }
});

// client.on(Events.MessageReactionAdd, async (reaction, user) => {
//   Container.getN8nService().createEventData(reaction.message, user, reaction.message.channel.isThread() ? reaction.message.channel.parent : reaction.message.channel, reaction);
// });
// client.on(Events.MessageReactionRemove, async (reaction, user) => {
//   Container.getN8nService().createEventData(reaction.message, user, reaction.message.channel.isThread() ? reaction.message.channel.parent : reaction.message.channel, reaction);
// });
// client.on(Events.ThreadCreate, async (thread) => {
//   Container.getN8nService().createEventData(thread);

//   const starterMessage = await thread.fetchStarterMessage();
//   if (starterMessage) {
//     Container.getN8nService().createEventData(starterMessage);
//   }
// });
// client.on(Events.MessageCreate, async (message) => {
//   message.channel
//   Container.getN8nService().createEventData(message, message.author);
// });

client.on(Events.ThreadCreate, async (thread) => {
  const loggerService = Container.getLoggerService();
  try {
    const databaseService = Container.getDatabaseService();
    const channelWebhook = await databaseService.getChannelWebhook(
      thread.parentId!
    );

    if (!channelWebhook) {
      return;
    }

    const messageData =
      Container.getN8nService().createEventDataFromThreadEvent(
        Events.ThreadCreate,
        thread
      );

    helper("Processing thread create event.", messageData);

    try {
      const starterMessage = await thread.fetchStarterMessage();
      if (starterMessage) {
        const starterMessageData =
          Container.getN8nService().createEventDataFromMessage(
            starterMessage,
            true
          );
        helper("Processing thread starter message.", starterMessageData);
      }
    } catch (error) {
      loggerService.error("Error processing thread starter message.", {
        error,
        threadId: thread.id,
      });
    }
  } catch (error) {
    loggerService.error("Error processing thread create event.", {
      error,
      threadId: thread.id,
    });
  }
});

client.on(Events.MessageCreate, async (message) => {
  const loggerService = Container.getLoggerService();
  try {
    const databaseService = Container.getDatabaseService();
    const channelWebhook = await databaseService.getChannelWebhook(
      message.channelId
    );

    if (!channelWebhook) {
      return;
    }

    if (message.author.bot && !channelWebhook.sendBotMessages) {
      return;
    }

    const messageData =
      Container.getN8nService().createEventDataFromMessage(message);

    helper("Processing message create event.", messageData);
  } catch (error) {
    loggerService.error("Error processing message create event.", {
      error,
      messageId: message.id,
    });
  }
});

function helper(message: string, messageData: any) {
  const loggerService = Container.getLoggerService();
  loggerService.info(message);
  loggerService.debug("content:", { content: messageData.content });
  loggerService.debug("author:", { author: messageData.author });
  loggerService.debug("channel:", { channel: messageData.channel });
  loggerService.debug("guild:", { guild: messageData.guild });
  loggerService.debug("message_id:", { message_id: messageData.message_id });
  loggerService.debug("original_message:", {
    original_message: messageData.original_message,
  });
  loggerService.debug("timestamp:", { timestamp: messageData.timestamp });
  loggerService.debug("thread:", { thread: messageData.thread });
}

async function initializeBot() {
  Container.initialize();

  const databaseService = Container.getDatabaseService();
  await databaseService.initModels();

  const configService = Container.getConfigService();
  return client.login(configService.getDiscordToken());
}

initializeBot();

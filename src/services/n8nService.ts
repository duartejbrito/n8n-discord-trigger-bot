import {
  AnyThreadChannel,
  GuildTextBasedChannel,
  Message,
  MessageReaction,
  ThreadChannel,
  User,
  Events,
} from "discord.js";

export interface IN8nService {
  createEventDataFromMessage(message: Message, isStarter?: boolean): any;
  createEventDataFromThreadEvent(eventType: Events, thread: ThreadChannel): any;
}

export class N8nService implements IN8nService {
  private static instance: IN8nService;

  private constructor() {
    // Private constructor for singleton
  }

  public static getInstance(): IN8nService {
    if (!N8nService.instance) {
      N8nService.instance = new N8nService();
    }
    return N8nService.instance;
  }

  public createEventDataFromMessage(
    message: Message,
    isStarter: boolean = false
  ): any {
    const isThread = message.channel.isThread() && !isStarter;
    const eventType = isStarter
      ? "thread_starter_message"
      : isThread
      ? "thread_message"
      : "message";

    const channel = isThread ? message.channel.parent : message.channel;
    const thread = isThread ? message.channel : null;

    const eventMessage = message;
    const eventAuthor = message.author;

    const data = {
      content: {
        text: eventMessage.content,
        type: eventType,
      },
      author: {
        id: eventAuthor.id,
        username: eventAuthor.username || "Unknown",
        discriminator: eventAuthor.discriminator || "0000",
      },
      channel: {
        id: channel?.id || "unknown",
        type: channel?.type || "text",
      },
      guild: message.guild
        ? {
            id: message.guild.id,
            name: message.guild.name,
          }
        : null,
      message_id: message.id,
      original_message: message,
      timestamp: Date.now(),
      thread: {},
    };

    if (thread) {
      data.thread = {
        id: thread.id,
        name: thread.name,
        type: thread.type,
        archived: thread.archived,
        auto_archive_duration: thread.autoArchiveDuration,
        locked: thread.locked,
        parent_id: thread.parentId,
        rate_limit_per_user: thread.rateLimitPerUser,
      };
    }

    return data;
  }

  public createEventDataFromThreadEvent(
    eventType: Events,
    thread: AnyThreadChannel
  ): any {
    const channel = thread.parent;

    const data = {
      content: {
        text: eventType === Events.ThreadCreate ? thread.name : "",
        type: eventType,
      },
      author: {},
      channel: {
        id: channel?.id || "unknown",
        name: channel?.name || "Unknown",
        type: channel?.type || "text",
      },
      guild: thread.guild
        ? {
            id: thread.guild.id,
            name: thread.guild.name,
          }
        : null,
      message_id: thread.id,
      original_message: thread,
      timestamp: Date.now(),
    };

    return data;
  }
}

import * as ping from "./ping.js";
import * as setup from "./setup.js";
import * as remove from "./remove.js";
import * as status from "./status.js";
import * as list from "./list.js";
import * as stats from "./stats.js";

export const commands = { ping, setup, remove, status, list, stats };

export const commandsData = Object.values(commands).map(
  (command) => command.data
);

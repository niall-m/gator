import { handlerAggregate } from "./commands/aggregate";
import {
  CommandsRegistry,
  registerCommand,
  runCommand,
} from "./commands/commands";
import { handlerAddFeed, handlerListFeeds } from "./commands/feeds";
import {
  handlerFollowFeed,
  handlerGetUserFollows,
  handlerUnfollow,
} from "./commands/follows";
import {
  handlerListUsers,
  handlerLogin,
  handlerRegister,
  handlerReset,
} from "./commands/users";
import { middlewareLoggedIn } from "./commands/middleware";
import { handlerBrowse } from "./commands/browse";

const Commands = {
  login: "login",
  register: "register",
  reset: "reset",
  users: "users",
  agg: "agg",
  addfeed: "addfeed",
  feeds: "feeds",
  follow: "follow",
  following: "following",
  unfollow: "unfollow",
  browse: "browse",
} as const;

async function main() {
  const args = process.argv.slice(2);

  if (args.length < 1) {
    console.log("usage: cli <command> [args...]");
    process.exit(1);
  }

  const cmdName = args[0];
  const cmdArgs = args.slice(1);
  const commandsRegistry: CommandsRegistry = {};

  registerCommand(commandsRegistry, Commands.login, handlerLogin);
  registerCommand(commandsRegistry, Commands.register, handlerRegister);
  registerCommand(commandsRegistry, Commands.reset, handlerReset);
  registerCommand(commandsRegistry, Commands.users, handlerListUsers);
  registerCommand(commandsRegistry, Commands.agg, handlerAggregate);
  registerCommand(
    commandsRegistry,
    Commands.addfeed,
    middlewareLoggedIn(handlerAddFeed),
  );
  registerCommand(commandsRegistry, Commands.feeds, handlerListFeeds);
  registerCommand(
    commandsRegistry,
    Commands.follow,
    middlewareLoggedIn(handlerFollowFeed),
  );
  registerCommand(
    commandsRegistry,
    Commands.following,
    middlewareLoggedIn(handlerGetUserFollows),
  );
  registerCommand(
    commandsRegistry,
    Commands.unfollow,
    middlewareLoggedIn(handlerUnfollow),
  );
  registerCommand(
    commandsRegistry,
    Commands.browse,
    middlewareLoggedIn(handlerBrowse),
  );

  try {
    await runCommand(commandsRegistry, cmdName, ...cmdArgs);
  } catch (err) {
    if (err instanceof Error) {
      console.error(`Error running command ${cmdName}: ${err.message}`);
    } else {
      console.error(`Error running command ${cmdName}: ${err}`);
    }
    process.exit(1);
  }
  process.exit(0);
}

main();

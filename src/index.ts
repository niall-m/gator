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

async function main() {
  const args = process.argv.slice(2);

  if (args.length < 1) {
    console.log("usage: cli <command> [args...]");
    process.exit(1);
  }

  const cmdName = args[0];
  const cmdArgs = args.slice(1);
  const commandsRegistry: CommandsRegistry = {};

  registerCommand(commandsRegistry, "login", handlerLogin);
  registerCommand(commandsRegistry, "register", handlerRegister);
  registerCommand(commandsRegistry, "reset", handlerReset);
  registerCommand(commandsRegistry, "users", handlerListUsers);
  registerCommand(commandsRegistry, "agg", handlerAggregate);
  registerCommand(commandsRegistry, "feeds", handlerListFeeds);
  registerCommand(
    commandsRegistry,
    "addfeed",
    middlewareLoggedIn(handlerAddFeed),
  );
  registerCommand(
    commandsRegistry,
    "follow",
    middlewareLoggedIn(handlerFollowFeed),
  );
  registerCommand(
    commandsRegistry,
    "following",
    middlewareLoggedIn(handlerGetUserFollows),
  );
  registerCommand(
    commandsRegistry,
    "unfollow",
    middlewareLoggedIn(handlerUnfollow),
  );
  registerCommand(
    commandsRegistry,
    "browse",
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

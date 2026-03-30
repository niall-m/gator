import { readConfig } from "../config";
import { CommandHandler, UserCommandHandler } from "./commands";
import { getUser } from "../lib/db/queries/users";

export const middlewareLoggedIn = (
  handler: UserCommandHandler,
): CommandHandler => {
  return async (cmdName: string, ...args: string[]) => {
    const { currentUserName } = readConfig();

    if (!currentUserName) {
      throw new Error("No user is currently logged in");
    }

    const user = await getUser(currentUserName);
    if (!user) {
      throw new Error(`User ${currentUserName} not found`);
    }

    await handler(cmdName, user, ...args);
  };
};

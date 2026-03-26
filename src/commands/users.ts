import { setUser } from "../config";

export function handlerLogin(cmdName: string, ...args: string[]) {
  if (args.length !== 1 || typeof args[0] !== "string") {
    throw new Error(`Usage: ${cmdName} <username>`);
  }

  const username = args[0];
  setUser(username);
  console.log(`Logged in as ${username}`);
}

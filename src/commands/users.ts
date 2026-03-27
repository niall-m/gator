import { readConfig, setUser } from "../config";
import {
  createUser,
  getUser,
  getUsers,
  resetUsers,
} from "../lib/db/queries/users";

export async function handlerLogin(cmdName: string, ...args: string[]) {
  if (args.length !== 1 || typeof args[0] !== "string") {
    throw new Error(`Usage: ${cmdName} <username>`);
  }

  const username = args[0];
  const existingUser = await getUser(username);
  if (!existingUser) {
    throw new Error(`User ${username} not found`);
  }

  setUser(existingUser.name);
  console.log(`Logged in as ${username}`);
}

export async function handlerRegister(cmdName: string, ...args: string[]) {
  if (args.length !== 1 || typeof args[0] !== "string") {
    throw new Error(`Usage: ${cmdName} <username>`);
  }

  const username = args[0];
  const user = await createUser(username);
  if (!user) {
    throw new Error(`User ${username} not found`);
  }

  setUser(user.name);
  console.log(`Registered user: ${username}`);
}

export async function handlerReset(_cmdName: string) {
  await resetUsers();
  console.log("DB Users table reset successfully!");
}

export async function handlerListUsers(_cmdName: string) {
  const users = await getUsers();
  const { currentUserName } = readConfig();

  for (const user of users) {
    const suffix = user.name === currentUserName ? " (current)" : "";
    console.log(`* ${user.name}${suffix}`);
  }
}

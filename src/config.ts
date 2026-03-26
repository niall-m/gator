import { homedir } from "os";
import { readFileSync, writeFileSync } from "fs";
import { join } from "path";

export type Config = {
  dbUrl: string;
  currentUserName?: string;
};

type RawConfig = {
  db_url: string;
  current_user_name?: string;
};

export function setUser(name: string): void {
  const config: Config = readConfig();
  writeConfig({
    ...config,
    currentUserName: name,
  });
}

export function readConfig(): Config {
  const configString = readFileSync(getConfigFilePath(), "utf8");
  const rawConfig = JSON.parse(configString);

  return validateConfig(rawConfig);
}

function getConfigFilePath(): string {
  return join(homedir(), ".gatorconfig.json");
}

function writeConfig(cfg: Config): void {
  const rawConfig: RawConfig = {
    db_url: cfg.dbUrl,
    current_user_name: cfg.currentUserName,
  };

  writeFileSync(getConfigFilePath(), JSON.stringify(rawConfig, null, 2), {
    encoding: "utf-8",
  });
}

function validateConfig(rawConfig: unknown): Config {
  if (typeof rawConfig !== "object" || rawConfig === null) {
    throw new Error("Invalid config");
  }

  const config = rawConfig as Record<string, unknown>;

  if (typeof config.db_url !== "string") {
    throw new Error("Invalid config: db_url must be a string");
  }

  if (
    config.current_user_name !== undefined &&
    typeof config.current_user_name !== "string"
  ) {
    throw new Error("Invalid config: current_user_name must be a string");
  }

  return {
    dbUrl: config.db_url,
    currentUserName: config.current_user_name as string | undefined,
  };
}

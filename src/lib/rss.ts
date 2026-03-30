import { XMLParser } from "fast-xml-parser";

type RSSFeed = {
  channel: {
    title: string;
    link: string;
    description: string;
    item: RSSItem[];
  };
};

type RSSItem = {
  title: string;
  link: string;
  description: string;
  pubDate: string;
};

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function getChannel(value: unknown): Record<string, unknown> {
  if (!isObject(value)) {
    throw new Error("Invalid RSS feed: root is not an object");
  }

  if (!isObject(value.rss)) {
    throw new Error("Invalid RSS feed: missing rss");
  }

  if (!isObject(value.rss.channel)) {
    throw new Error("Invalid RSS feed: missing channel");
  }

  return value.rss.channel;
}

function parseChannelMeta(channel: Record<string, unknown>): {
  title: string;
  link: string;
  description: string;
} {
  const { title, link, description } = channel;

  if (
    !isNonEmptyString(title) ||
    !isNonEmptyString(link) ||
    !isNonEmptyString(description)
  ) {
    throw new Error("Invalid RSS feed: missing channel metadata");
  }

  return { title, link, description };
}

function normalizeItems(channel: Record<string, unknown>): unknown[] {
  const rawItem = channel.item;

  if (Array.isArray(rawItem)) {
    return rawItem;
  }

  if (isObject(rawItem)) {
    return [rawItem];
  }

  return [];
}

function parseItem(value: unknown): RSSItem | null {
  if (!isObject(value)) {
    return null;
  }

  const { title, link, description, pubDate } = value;

  if (
    !isNonEmptyString(title) ||
    !isNonEmptyString(link) ||
    !isNonEmptyString(description) ||
    !isNonEmptyString(pubDate)
  ) {
    return null;
  }

  return {
    title,
    link,
    description,
    pubDate,
  };
}

function parseRSSItems(items: unknown[]): RSSItem[] {
  return items.flatMap((item) => {
    const parsed = parseItem(item);
    return parsed ? [parsed] : [];
  });
}

export async function fetchFeed(feedURL: string): Promise<RSSFeed> {
  const res = await fetch(feedURL, {
    headers: {
      "User-Agent": "gator",
    },
  });

  if (!res.ok) {
    throw new Error(`Request failed: ${res.status} ${res.statusText}`);
  }

  const xmlText = await res.text();
  const parser = new XMLParser({
    processEntities: {
      maxTotalExpansions: 10_000,
    },
  });
  const parsed: unknown = parser.parse(xmlText);

  const channel = getChannel(parsed);
  const { title, link, description } = parseChannelMeta(channel);
  const items = normalizeItems(channel);
  const validItems = parseRSSItems(items);

  return {
    channel: {
      title,
      link,
      description,
      item: validItems,
    },
  };
}

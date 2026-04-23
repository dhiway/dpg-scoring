import { createSignedHeaders } from "./auth-utils";

interface CliOptions {
  url: string;
  keyId: string;
  method: string;
  format: "json" | "curl";
}

function parseArgs(argv: string[]): CliOptions {
  const options: CliOptions = {
    url: "http://localhost:3000/api/v1/scores/match",
    keyId: "match-score-client",
    method: "POST",
    format: "json",
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    const next = argv[index + 1];

    if (arg === "--help") {
      printHelp();
      process.exit(0);
    }

    if (arg === "--url" && next) {
      options.url = next;
      index += 1;
      continue;
    }

    if (arg === "--key-id" && next) {
      options.keyId = next;
      index += 1;
      continue;
    }

    if (arg === "--method" && next) {
      options.method = next;
      index += 1;
      continue;
    }

    if (arg === "--format" && next && (next === "json" || next === "curl")) {
      options.format = next;
      index += 1;
    }
  }

  return options;
}

function printHelp() {
  console.log(`Usage: pnpm auth:headers -- [options]

Options:
  --url <url>           Request URL. Default: http://localhost:3000/api/v1/scores/match
  --key-id <keyId>      Key id from config/auth.keys.json. Default: match-score-client
  --method <method>     HTTP method. Default: POST
  --format <json|curl>  Output format. Default: json
  --help                Show this help message`);
}

function printCurlHeaders(headers: Record<string, string>) {
  for (const [key, value] of Object.entries(headers)) {
    console.log(`-H "${key}: ${value}"`);
  }
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const requestUrl = new URL(options.url);
  const headers = createSignedHeaders(
    options.method,
    requestUrl,
    options.keyId,
  );

  if (options.format === "curl") {
    printCurlHeaders(headers);
    return;
  }

  console.log(JSON.stringify(headers, null, 2));
}

void main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown error";
  console.error(message);
  process.exit(1);
});

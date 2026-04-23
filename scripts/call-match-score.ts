import { createSignedHeaders, readJsonFile } from "./auth-utils";

interface CliOptions {
  url: string;
  keyId: string;
  payloadPath?: string;
}

function parseArgs(argv: string[]): CliOptions {
  const options: CliOptions = {
    url: "http://localhost:3000/api/v1/scores/match",
    keyId: "match-score-client",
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

    if (arg === "--payload" && next) {
      options.payloadPath = next;
      index += 1;
      continue;
    }
  }

  return options;
}

function printHelp() {
  console.log(`Usage: pnpm call:match-score -- [options]

Options:
  --url <url>         Request URL. Default: http://localhost:3000/api/v1/scores/match
  --key-id <keyId>    Key id from config/auth.keys.json. Default: match-score-client
  --payload <path>    Optional JSON payload file
  --help              Show this help message`);
}

function buildSamplePayload() {
  return {
    version: "v1",
    promptVersion: "match-compatibility-v1",
    itemA: {
      item_network: "yellow_dot",
      item_domain: "student",
      item_type: "profile_1.0",
      item_id: "5413356c-2ced-4892-8050-bb19dfdf9928",
      item_instance_url: "https://ubi-backend.onest.dhiway.net",
      item_schema_url:
        "https://ubi-backend.onest.dhiway.net/api/v1/network/schema/yellow_dot/student/profile_1.0",
      item_state: {
        city: "Secunderabad",
        name: "Student Example",
        grade: "10",
        preferred_subject: "maths, Physics",
      },
      item_latitude: null,
      item_longitude: null,
    },
    itemB: {
      item_network: "yellow_dot",
      item_domain: "tutor",
      item_type: "profile_1.0",
      item_id: "f7f124fe-6746-45bb-8323-5b7ec95f5d07",
      item_instance_url: "https://ubi-backend.onest.dhiway.net",
      item_schema_url:
        "https://ubi-backend.onest.dhiway.net/api/v1/network/schema/yellow_dot/tutor/profile_1.0",
      item_state: {
        name: "Tutor Example",
        subjects: ["English"],
        teaching_mode: "online",
        experience_years: 2,
      },
      item_latitude: null,
      item_longitude: null,
    },
  };
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const requestUrl = new URL(options.url);
  const payload = options.payloadPath
    ? readJsonFile<Record<string, unknown>>(options.payloadPath)
    : buildSamplePayload();
  const authHeaders = createSignedHeaders("POST", requestUrl, options.keyId);

  const response = await fetch(requestUrl, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...authHeaders,
    },
    body: JSON.stringify(payload),
  });

  const responseText = await response.text();

  console.log(`Status: ${response.status}`);
  console.log(responseText);

  if (!response.ok) {
    process.exit(1);
  }
}

void main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown error";
  console.error(message);
  process.exit(1);
});

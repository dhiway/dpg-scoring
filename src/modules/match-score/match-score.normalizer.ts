import type { MatchScoreRequest } from "./match-score.schema";
import type {
  MatchScorePromptPayload,
  NormalizedDpgItem,
} from "./match-score.types";

const REDACTED_STATE_KEYS = new Set([
  "phone",
  "mobile",
  "email",
  "alternateemail",
  "alternate_email",
  "personalemail",
  "personal_email",
  "hiringmanageremail",
  "hiring_manager_email",
  "hiringmanagerphonenumber",
  "hiring_manager_phone_number",
  "contactnumber",
  "contact_number",
]);

function normalizeKey(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function sanitizeUnknown(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((entry) => sanitizeUnknown(entry));
  }

  if (value && typeof value === "object") {
    const sanitizedEntries = Object.entries(value as Record<string, unknown>)
      .filter(([key]) => !REDACTED_STATE_KEYS.has(normalizeKey(key)))
      .map(([key, entryValue]) => [key, sanitizeUnknown(entryValue)]);

    return Object.fromEntries(sanitizedEntries);
  }

  return value;
}

function normalizeItem(item: MatchScoreRequest["itemA"]): NormalizedDpgItem {
  return {
    itemNetwork: item.item_network,
    itemDomain: item.item_domain,
    itemType: item.item_type,
    itemInstanceUrl: item.item_instance_url,
    itemSchemaUrl: item.item_schema_url,
    itemLatitude: item.item_latitude,
    itemLongitude: item.item_longitude,
    itemState: sanitizeUnknown(item.item_state) as Record<string, unknown>,
  };
}

export function normalizeMatchScoreInput(
  input: MatchScoreRequest,
): MatchScorePromptPayload {
  return {
    itemA: normalizeItem(input.itemA),
    itemB: normalizeItem(input.itemB),
  };
}

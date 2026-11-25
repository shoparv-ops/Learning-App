export function isValidConfidence(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= 5
  );
}

export function isNonEmptyText(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export function isValidDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const parsed = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  );
}

export interface CreateEntryInput {
  topic?: unknown;
  date?: unknown;
  learned?: unknown;
  confidence?: unknown;
  category?: unknown;
}

export function validateCreateEntry(body: CreateEntryInput): string | null {
  if (!isNonEmptyText(body.topic)) return "Topic is required.";
  if (!isValidDate(body.date)) {
    return "Date must be a real date in YYYY-MM-DD format.";
  }
  if (!isNonEmptyText(body.learned)) {
    return "Learning description is required.";
  }
  if (!isValidConfidence(body.confidence)) {
    return "Confidence must be an integer from 1 to 5.";
  }
  if (!isNonEmptyText(body.category)) return "Category is required.";
  return null;
}

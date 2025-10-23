import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { v4 as uuidv4 } from "uuid";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getComponentName(name: string): string {
  // convert kebab-case to title case
  return name.replace(/-/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type WithoutChild<T> = T extends { child?: any } ? Omit<T, "child"> : T;
export type WithoutChildrenOrChild<T> = WithoutChildren<WithoutChild<T>>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type WithoutChildren<T> = T extends { children?: any }
  ? Omit<T, "children">
  : T;
export type WithElementRef<T, U extends HTMLElement = HTMLElement> = T & {
  ref?: U | null;
};

/**
 * Generates a unique identifier (UUID) in 6 characters with optional prefix and/or suffix.
 *
 * @param options - An optional object containing `prefix` and/or `suffix` strings to be added
 *              as a prefix or suffix to the generated UUID.
 *              - `prefix`: A string to prepend to the UUID.
 *              - `suffix`: A string to append to the UUID.
 *
 * @returns A string representing the generated UUID with the optional prefix and/or suffix.
 *
 * @example
 * // Generate a UUID with no prefix or suffix
 * const uuid = mkUUID();
 * console.log(uuid); // Example output: "a1b2c3"
 *
 * @example
 * // Generate a UUID with a prefix
 * const uuidWithPrefix = mkUUID({ prefix: "ID-" });
 * console.log(uuidWithPrefix); // Example output: "ID-a1b2c3"
 *
 * @example
 * // Generate a UUID with a suffix
 * const uuidWithSuffix = mkUUID({ suffix: "-END" });
 * console.log(uuidWithSuffix); // Example output: "a1b2c3-END"
 *
 * @example
 * // Generate a UUID with both prefix and suffix
 * const uuidWithBoth = mkUUID({ prefix: "ID-", suffix: "-END" });
 * console.log(uuidWithBoth); // Example output: "ID-a1b2c3-END"
 */
export function mkUUID(options?: { prefix?: string; suffix?: string }) {
  const prefix = options?.prefix?.trim() ?? "";
  const suffix = options?.suffix?.trim() ?? "";
  return `${prefix}${uuidv4().replace(/[-_]/g, "").slice(0, 6)}${suffix}`;
}

/**
 * Formats a date (Date object or ISO string) into a readable string.
 *
 * @param input - A Date object or a date string (e.g. "1987-07-12T00:00:00.000Z").
 * @param options - Optional settings.
 * @param options.format - Format style:
 *   - `'long'` (default): e.g. "July 12, 1987"
 *   - `'short'`: e.g. "Jul 12, 1987"
 *   - `'numeric'`: e.g. "07/12/1987"
 *
 * @defaultReturn Current date if no input is provided.
 * @returns A formatted date string.
 */
export function formatDate(
  input: Date | string = new Date(),
  options?: { format?: "long" | "short" | "numeric" }
): string {
  const date = typeof input === "string" ? new Date(input) : input;

  if (isNaN(date.getTime())) return "Invalid Date";

  const format = options?.format ?? "short";

  const formatOptions: Intl.DateTimeFormatOptions =
    format === "numeric"
      ? { month: "2-digit", day: "2-digit", year: "numeric" }
      : format === "short"
      ? { month: "short", day: "numeric", year: "numeric" }
      : { month: "long", day: "numeric", year: "numeric" };

  return new Intl.DateTimeFormat("en-US", formatOptions).format(date);
}

export interface FullNameParts {
  /**
   * Optional title that comes before the name.
   *
   * Example: "Atty.", "Dr.", "Engr."
   */
  professionalPrefix?: string | null;

  /**
   * The person's given name.
   *
   * Example: "Juan"
   */
  firstName: string;

  /**
   * The person's middle name.
   *
   * Example: "Carlos"
   */
  middleName?: string | null;

  /**
   * The person's last name or surname.
   *
   * Example: "Dela Cruz"
   */
  lastName: string;

  /**
   * Optional generational name extension.
   *
   * Example: "Jr.", "Sr.", "III"
   */
  nameExtension?: string | null;

  /**
   * Optional professional or academic suffix.
   *
   * Example: "CPA", "PhD", "RPh"
   */
  professionalSuffix?: string | null;
}

/**
 * Formats a name extension for display by applying standard punctuation.
 *
 * - Adds a period to `Jr` or `Sr` (→ `Jr.` / `Sr.`)
 * - Leaves Roman numerals like `III`, `IV`, etc. unchanged
 * - Trims whitespace and ensures proper casing
 *
 * @param extension - The name extension string, typically stored as `Jr`, `Sr`, `III`, etc.
 * @returns The formatted extension for display (e.g., `Jr.`), or `undefined` if not provided
 *
 * @example
 * ```ts
 * formatNameExtension('Jr')  // "Jr."
 * formatNameExtension('III') // "III"
 * formatNameExtension()      // undefined
 * ```
 */
export function formatNameExtension(
  extension?: string | null
): string | undefined {
  if (!extension) return undefined;

  const clean = extension.trim();

  // capitalize only first letter
  const proper = clean[0].toUpperCase() + clean.slice(1).toLowerCase();

  if (proper === "Jr" || proper === "Sr") {
    return `${proper}.`; // add dot
  }

  return proper; // e.g., III, IV stays as written
}

/**
 * Returns a formatted full name string with optional professional prefix and suffix.
 *
 * @param parts - Object containing parts of a person's name
 * @returns The formatted full name, suitable for formal display
 *
 * @example
 * ```ts
 * import { formatFullName } from './formatFullName';
 *
 * const fullName = formatFullName({
 *   professionalPrefix: 'Atty.',
 *   firstName: 'Juan',
 *   middleName: 'Carlos',
 *   lastName: 'Dela Cruz',
 *   nameExtension: 'Jr.',
 *   professionalSuffix: 'CPA'
 * });
 *
 * console.log(fullName); // "Atty. Juan Carlos Dela Cruz Jr., CPA"
 * ```
 */
export function formatFullName(
  {
    professionalPrefix,
    firstName,
    middleName,
    lastName,
    nameExtension,
    professionalSuffix,
  }: FullNameParts,
  format?: { order?: "lastname" | "firstname"; middlename?: "full" | "initial" }
): string {
  const middlename =
    format?.middlename === "initial"
      ? `${middleName ? middleName.trim().at(0) : ""}.`
      : `${middleName ? middleName.trim() : ""}`;

  const fullName = [
    professionalPrefix?.trim(),
    firstName.trim(),
    middlename,
    lastName.trim() + (nameExtension ? "," : ""),
    formatNameExtension(nameExtension),
  ]
    .filter(Boolean)
    .join(" ");

  if (format?.order === "lastname") {
    const suffix = professionalSuffix?.trim()
      ? `, ${professionalSuffix?.trim()}`
      : "";

    const middleWithExtension = middlename
      ? `${middlename}${
          nameExtension ? ", " + (formatNameExtension(nameExtension) ?? "") : ""
        }`
      : `${
          nameExtension ? ", " + (formatNameExtension(nameExtension) ?? "") : ""
        }`;

    return `${
      professionalPrefix ? professionalPrefix.trim() + ". " : ""
    } ${lastName.trim()}, ${firstName.trim()} ${middleWithExtension}${suffix}`;
  }

  return professionalSuffix?.trim()
    ? `${fullName}, ${professionalSuffix.trim()}`
    : fullName;
}

export function formatPhone(value: string | number): string {
  // Keep only digits
  value =
    typeof value === "number"
      ? "0" + String(value).replace(/\D/g, "")
      : value.replace(/\D/g, "");

  // If first digit is not 0, clear the input
  if (value.length > 0 && value[0] !== "0") {
    return "";
  }

  // Limit to max 11 digits
  value = value.slice(0, 11);

  // Format: xxxx xxx xxxx
  if (value.length > 4) {
    value = value.slice(0, 4) + " " + value.slice(4);
  }
  if (value.length > 8) {
    value = value.slice(0, 8) + " " + value.slice(8);
  }

  return value;
}

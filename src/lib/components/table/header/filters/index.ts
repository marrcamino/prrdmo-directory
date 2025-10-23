import FilterDivision from "$routes/positions/filter-division.svelte";
import FilterStatus from "./filter-status.svelte";
import TblEmpType from "./filter-emp-type.svelte";
import { cn } from "$lib/utils";

const className = cn(
  "text-[.6rem] text-muted-foreground -translate-y-[1px] bg-background px-0.5 absolute -top-1.5 left-1"
);
/**
 * Use this like
 * @example
 * ```ts
 * {@html triggerLabel("Status")}
 * ```
 */
export function triggerLabel(label: string) {
  return `<div
      class="${className}"
    >
      ${label}
    </div>`;
}
export { FilterDivision, TblEmpType, FilterStatus };

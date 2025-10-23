// Position Type
export type PositionKey = keyof typeof POSITION_TYPE_MAP;
export type PositionType = (typeof POSITION_TYPE_MAP)[PositionKey];
export const POSITION_TYPE_MAP = {
  /** Permanent */
  1: "Permanent",
  /** Casual */
  2: "Casual",
  /** Contract of Service (COS)*/
  3: "Contract of Service (COS)",
  /** Job Order */
  4: "Job Order",
} as const;

//SEX
export type SexKey = keyof typeof SEX_TYPE_MAP;
export type SexKeyString = `${keyof typeof SEX_TYPE_MAP}`;
export const SEX_TYPE_MAP = {
  /** Male */
  1: "Male",
  /** Female */
  2: "Female",
} as const;

// Employee Type
export type EmployeeStatusTypeKey = keyof typeof EMPLOYEE_STATUS_TYPE_MAP;
export const EMPLOYEE_STATUS_TYPE_MAP = {
  /** All Status */
  all: "All Status",
  /** Active */
  active: "Active",
  /** Inactive */
  inactive: "Inactive",
} as const;

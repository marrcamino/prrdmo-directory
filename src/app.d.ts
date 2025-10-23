import type { PositionKey, SexKey } from "$lib/ts/constant";

declare global {
  /** http://127.0.0.1:5000 */
  const BASE_URL: string;

  type Employee = {
    employee_pk: number;
    firstname: string;
    lastname: string;
    middlename: string | null;
    extension: string | null;
    sex: SexKey;
    birthday: string;
    address: string | null;
    email: string | null;
    tin_id: string | null;
    phone_num: number | null;
    profile: string | null;
  };

  type Division = {
    division_pk: number;
    division_order: number;
    division_title: string;
  };

  type Position = {
    position_pk: number;
    division_fk: Division["division_pk"];
    employee_fk: Employee["employee_pk"] | null;
    position_type: PositionKey;
    position_num: string;
    position_title: string;
    position_alias: string | null;
  };
}

export {};

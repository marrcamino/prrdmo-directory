import TblHeaderSortBtn from "$lib/components/table/header/tbl-header-sort-btn.svelte";
import { renderComponent } from "$lib/components/ui/data-table/index.js";
import { formatFullName } from "$lib/utils";
import type { ColumnDef } from "@tanstack/table-core";
import TblCellAction from "./table-cell/tbl-cell-action.svelte";
import TblCellBirthday from "./table-cell/tbl-cell-birthday.svelte";
import TblCellEmpType from "$lib/components/table/tbl-cell-emp-type.svelte";
import TblCellFullname from "./table-cell/tbl-cell-fullname.svelte";
import TblCellStatus from "./table-cell/tbl-cell-status.svelte";
import TblHeaderStatus from "./table-header/tbl-header-status.svelte";
import TblHeaderType from "$lib/components/table/header/tbl-header-type.svelte";

export type EmployeeTblCols = Pick<
  Employee,
  "employee_pk" | "lastname" | "firstname" | "middlename" | "birthday"
>;

export const columns: ColumnDef<Employee, unknown>[] = [
  {
    id: "fullname",
    accessorFn: (row) =>
      formatFullName(
        {
          lastName: row.lastname,
          firstName: row.firstname,
          middleName: row.middlename,
          nameExtension: row.extension,
        },
        {
          order: "lastname",
        }
      ),
    header: ({ column }) => {
      return renderComponent(TblHeaderSortBtn, {
        title: "FULL NAME",
        onclick: column.getToggleSortingHandler(),
        isSorted: column.getIsSorted(),
        wrapperStyle: "min-width: 300px;",
      });
    },
    cell: ({ row }) => {
      return renderComponent(TblCellFullname, {
        profile: row.original.profile,
        lastname: row.original.lastname,
        firstname: row.original.firstname,
        middlename: row.original.middlename,
        extension: row.original.extension,
      });
    },
  },

  {
    id: "status",
    header: () => renderComponent(TblHeaderStatus),
    cell: ({ row }) => {
      return renderComponent(TblCellStatus, {
        employee_pk: row.original.employee_pk,
      });
    },
  },

  {
    id: "type",
    header: () => renderComponent(TblHeaderType),
    cell: ({ row }) => {
      return renderComponent(TblCellEmpType, {
        employee_pk: row.original.employee_pk,
      });
    },
  },
  {
    id: "birthday",
    accessorFn: (row) => {
      // This accessor sorts birthdays by month and day only, ignoring the year.
      const d = new Date(row.birthday);
      return d.getMonth() * 100 + d.getDate();
    },
    header: ({ column }) => {
      return renderComponent(TblHeaderSortBtn, {
        title: "BIRTHDAY",
        onclick: column.getToggleSortingHandler(),
        isSorted: column.getIsSorted(),
        sortType: "date",
      });
    },
    cell: ({ row }) => {
      return renderComponent(TblCellBirthday, {
        birthday: row.original.birthday,
      });
    },
  },
  {
    id: "action",
    cell: ({ row }) => {
      return renderComponent(TblCellAction, { id: row.original.employee_pk });
    },
  },
];

import TblHeaderSortBtn from "$lib/components/table/header/tbl-header-sort-btn.svelte";
import TblHeaderType from "$lib/components/table/header/tbl-header-type.svelte";
import { renderComponent } from "$lib/components/ui/data-table/index.js";
import { POSITION_TYPE_MAP } from "$lib/ts/constant";
import type { ColumnDef } from "@tanstack/table-core";
import TblAction from "./tbl-action.svelte";
import TblAssignCell from "./tbl-assign-cell.svelte";
import TblCellTitle from "./tbl-cell-title.svelte";
import TblCellEmpType from "$lib/components/table/tbl-cell-emp-type.svelte";

export type TblPositionColDef = Position & { assignee: string };
export const columns: ColumnDef<TblPositionColDef, unknown>[] = [
  {
    accessorKey: "position_num",
    header: ({ column }) => {
      return renderComponent(TblHeaderSortBtn, {
        title: "POSITION NUMBER",
        onclick: column.getToggleSortingHandler(),
        isSorted: column.getIsSorted(),
        wrapperStyle: "min-width: 130px;",
      });
    },
  },
  {
    accessorKey: "position_title",
    header: ({ column }) => {
      return renderComponent(TblHeaderSortBtn, {
        title: "POSITION TITLE",
        onclick: column.getToggleSortingHandler(),
        isSorted: column.getIsSorted(),
        wrapperStyle: "min-width: 300px;",
      });
    },
    cell: ({ row, table }) => {
      return renderComponent(TblCellTitle, {
        title: row.original.position_title,
        division_fk: row.original.division_fk,
        tableIsSorted: table.getState().sorting.length !== 0,
      });
    },
  },
  {
    accessorKey: "position_alias",
    header: ({ column }) => {
      return renderComponent(TblHeaderSortBtn, {
        title: "POSITION ALIAS",
        onclick: column.getToggleSortingHandler(),
        isSorted: column.getIsSorted(),
        wrapperStyle: "min-width: 130px;",
      });
    },
  },
  {
    id: "position_type",
    accessorFn: (row) => POSITION_TYPE_MAP[row.position_type],
    header: () => renderComponent(TblHeaderType),
    cell: ({ row }) => {
      return renderComponent(TblCellEmpType, {
        position_type: row.original.position_type,
      });
    },
    // cell: ({ row }) => POSITION_TYPE_MAP[row.original.position_type],
  },
  {
    accessorKey: "assignee",
    header: ({ column }) => {
      return renderComponent(TblHeaderSortBtn, {
        title: "ASSIGNEE",
        onclick: column.getToggleSortingHandler(),
        isSorted: column.getIsSorted(),
        wrapperStyle: "min-width: 300px;",
      });
    },
    cell: ({ row }) => {
      return renderComponent(TblAssignCell, {
        employee_id: row.original.employee_fk,
        position_id: row.original.position_pk,
        assignee: row.original.assignee,
      });
    },
  },
  {
    id: "actions",
    cell: ({ row }) => {
      return renderComponent(TblAction, {
        positionId: row.original.position_pk,
      });
    },
  },
];

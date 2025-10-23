<script lang="ts">
  import { FlexRender } from "$lib/components/ui/data-table/index.js";
  import * as DropdownMenu from "$lib/components/ui/dropdown-menu/index.js";
  import { TableCell, TableRow } from "$lib/components/ui/table/index.js";
  import { getPositionDivisionContext } from "$routes/positions/contex.svelte";
  import { EllipsisVertical } from "@lucide/svelte";
  import type { Table } from "@tanstack/table-core";
  import { columns, type TblPositionColDef } from "./tbl-schema";
  interface Props {
    division: Division;
    table: Table<TblPositionColDef>;
  }

  let { division, table }: Props = $props();

  const context = getPositionDivisionContext();

  let rows = $derived(
    table
      .getRowModel()
      .rows.filter((r) => r.original.division_fk === division.division_pk)
  );
</script>

{#if !context.divisionFilterKey}
  <TableRow
    class="hover:[&,&>svelte-css-wrapper]:[&>th,td]:bg-blue-50   hover:dark:[&,&>svelte-css-wrapper]:[&>th,td]:bg-blue-900/20 "
  >
    <TableCell
      colspan={columns.length - 1}
      class="italic font-semibold text-muted-foreground p-0"
    >
      <div class="bg-blue-50 p-2 text-xs dark:bg-blue-900/20">
        {division.division_title}
      </div>
    </TableCell>
    <TableCell class="bg-blue-50 py-0 dark:bg-blue-900/20">
      <DropdownMenu.Root>
        <DropdownMenu.Trigger class="cursor-pointer px-2 py-2">
          <span class="sr-only">Open menu</span>
          <EllipsisVertical class="size-4 text-muted-foreground " />
        </DropdownMenu.Trigger>
        <DropdownMenu.Content align="end">
          <DropdownMenu.Group>
            <DropdownMenu.Label>Division</DropdownMenu.Label>
            <DropdownMenu.Item
              class="cursor-pointer"
              onclick={() => {
                context.divisionToAlter = division.division_pk;
                context.divisionDialog = true;
              }}>Edit</DropdownMenu.Item
            >
            <DropdownMenu.Item
              class="cursor-pointer"
              onclick={() => {
                context.divisionToAlter = division.division_pk;
                context.divisionDelDialog = true;
              }}>Delete</DropdownMenu.Item
            >
          </DropdownMenu.Group>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    </TableCell>
  </TableRow>
{/if}

{#each rows as row (row.id)}
  <TableRow data-state={row.getIsSelected() && "selected"}>
    {#each row.getVisibleCells() as cell (cell.id)}
      <TableCell>
        <FlexRender
          content={cell.column.columnDef.cell}
          context={cell.getContext()}
        />
      </TableCell>
    {/each}
  </TableRow>
{:else}
  <TableRow>
    <TableCell
      colspan={columns.length}
      class="text-muted-foreground text-xs pointer-events-none "
    >
      No items
    </TableCell>
  </TableRow>
{/each}

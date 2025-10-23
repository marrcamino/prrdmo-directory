<script lang="ts">
  import RouteContent from "$lib/components/route-content.svelte";
  import SearchInput from "$lib/components/search-input.svelte";
  import Badge from "$lib/components/ui/badge/badge.svelte";
  import { Button, buttonVariants } from "$lib/components/ui/button";
  import * as DropdownMenu from "$lib/components/ui/dropdown-menu/index.js";
  import { ChevronDown, Wrench } from "@lucide/svelte";
  import { fade } from "svelte/transition";
  import { getPositionDivisionContext } from "./contex.svelte";
  import DeleteDivisionDialog from "./delete-division-dialog.svelte";
  import DeletePositionDialog from "./delete-position-dialog.svelte";
  import AddDivision from "./dialogs/add-edit-division.svelte";
  import AddPosition from "./dialogs/add-edit-position.svelte";
  import AssignDialog from "./dialogs/assign-dialog.svelte";
  import DivisionSorter from "./division-sorter.svelte";
  import FilterDivision from "./filter-division.svelte";
  import PositionTbl from "./position-tbl.svelte";
  const context = getPositionDivisionContext();

  let positionWithAssignee = $derived(
    context.origPositions.filter((p) => p.employee_fk)
  );

  let vacantPositions = $derived(
    context.origPositions.filter((p) => !p.employee_fk)
  );
</script>

<svelte:head>
  <title>Positions</title>
</svelte:head>
<RouteContent contentHeight="100dvh - 52px">
  {#snippet header()}
    <div class="flex w-full items-center">
      <div class="font-bold">Positions</div>
      <div class="mr-auto ml-1 hidden md:block">
        <Badge variant="secondary">
          <span class="-translate-[1px]"
            >{positionWithAssignee.length}/{context.origPositions.length} Active</span
          >
        </Badge>
        <Badge variant="secondary">
          <span class="-translate-[1px]">{vacantPositions.length} Vacant</span>
        </Badge>
      </div>

      <div class="flex items-center ml-auto">
        <Button
          variant="secondary"
          class="mr-1"
          onclick={() => {
            context.divisionIsSorting = true;
          }}><Wrench />Division Order</Button
        >

        <Button
          class="rounded-e-none border-r"
          disabled={context.divisionIsSorting}
          onclick={() => {
            context.positionDialog = true;
          }}>New Position</Button
        >

        <DropdownMenu.Root>
          <DropdownMenu.Trigger
            class={buttonVariants({ class: "rounded-s-none" })}
            disabled={context.divisionIsSorting}
          >
            <ChevronDown />
          </DropdownMenu.Trigger>
          <DropdownMenu.Content align="end">
            <DropdownMenu.Group>
              <DropdownMenu.Item
                class="cursor-pointer"
                onclick={() => {
                  context.divisionDialog = true;
                }}>Division</DropdownMenu.Item
              >
            </DropdownMenu.Group>
          </DropdownMenu.Content>
        </DropdownMenu.Root>
      </div>
    </div>
  {/snippet}
  <div class="flex items-center sticky top-0 bg-background z-[1] pb-3 px-2">
    <div class="pt-3 flex gap-2 w-full">
      <SearchInput bind:value={context.searchValue} />
      <FilterDivision />
    </div>
  </div>
  <div>
    {#if !context.divisionIsSorting}
      <div in:fade={{ duration: 200, delay: 200 }} out:fade={{ duration: 200 }}>
        <div class="pb-8 px-2">
          <PositionTbl />
        </div>
      </div>
    {:else}
      <div
        in:fade={{ duration: 200, delay: 200 }}
        out:fade={{ duration: 200 }}
        class="py-3"
      >
        <DivisionSorter />
      </div>
    {/if}
  </div>
</RouteContent>

<AssignDialog />

<AddPosition />
<AddDivision />

<DeletePositionDialog />
<DeleteDivisionDialog />

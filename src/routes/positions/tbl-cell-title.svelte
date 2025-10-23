<script lang="ts">
  import Badge from "$lib/components/ui/badge/badge.svelte";
  import { getPositionDivisionContext } from "./contex.svelte";

  interface Props {
    title: string;
    division_fk: number;
    tableIsSorted: boolean;
  }

  let { title, division_fk, tableIsSorted }: Props = $props();

  const context = getPositionDivisionContext();
</script>

<div class="min-w-[100px] text-wrap" {title}>{title}</div>
{#if context.isFiltered || (tableIsSorted && !context.divisionFilterKey)}
  <div class="mt-1">
    <Badge variant="secondary" class="px-1.5">
      <span class="-translate-y-[1px]"
        >{context.getDivision(division_fk)?.division_title}</span
      >
    </Badge>
  </div>
{/if}

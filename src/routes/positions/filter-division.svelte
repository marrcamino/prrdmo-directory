<script lang="ts">
  import * as Select from "$lib/components/ui/select/index.js";
  import { getPositionDivisionContext } from "$routes/positions/contex.svelte";
  import { triggerLabel } from "$lib/components/table/header/filters";

  const context = getPositionDivisionContext();

  let selectedDivision = $state("all");

  const triggerContent = $derived(
    context.origDivision.find((d) => String(d.division_pk) === selectedDivision)
      ?.division_title ?? "All Division"
  );
</script>

<Select.Root
  type="single"
  bind:value={selectedDivision}
  onValueChange={() => context.filterDivision(selectedDivision)}
>
  <Select.Trigger
    class="w-[190px] relative text-xs px-2"
    size="sm"
    title={triggerContent}
  >
    <span class="truncate">
      {triggerContent}
    </span>

    {@html triggerLabel("Division")}
  </Select.Trigger>
  <Select.Content>
    <Select.Group>
      <Select.Label>List of Division</Select.Label>
      <Select.Item value="all" label="All Division">All Division</Select.Item>
      {#each context.origDivision as division (division.division_pk)}
        <Select.Item
          value={String(division.division_pk)}
          label={division.division_title}
        >
          {division.division_title}
        </Select.Item>
      {/each}
    </Select.Group>
  </Select.Content>
</Select.Root>

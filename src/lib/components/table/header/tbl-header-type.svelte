<script lang="ts">
  import { POSITION_TYPE_MAP, type PositionKey } from "$lib/ts/constant";
  import * as Select from "$lib/components/ui/select/index.js";
  import { getEmployeeContext } from "$routes/employee/context.svelte";
  import { getPositionDivisionContext } from "$routes/positions/contex.svelte";

  const statusMap = Object.entries(POSITION_TYPE_MAP).map(([value, label]) => ({
    value,
    label,
  }));

  let value = $state("5");

  const context = getEmployeeContext();
  const positionContext = getPositionDivisionContext();

  const triggerContent = $derived(
    statusMap.find((f) => f.value === value)?.label ?? "All Type"
  );

  function onclick() {
    const key = Number(value) as PositionKey | 5;
    context.setEmployeeType(
      key,
      $state.snapshot(positionContext.origPositions)
    );

    positionContext.setPositionType(key);
  }
</script>

<Select.Root type="single" bind:value>
  <Select.Trigger
    class=" w-[120px] relative text-xs gap-1 px-2 data-[size=default]:h-7 uppercase"
    title={triggerContent}
  >
    <span class="truncate">{triggerContent}</span>
  </Select.Trigger>
  <Select.Content>
    <Select.Group>
      <Select.Label>Filter Type</Select.Label>
      <Select.Item value="5" label="All Type" {onclick}>All Type</Select.Item>
      {#each statusMap as status (status.value)}
        <Select.Item value={status.value} label={status.label} {onclick}>
          {status.label}
        </Select.Item>
      {/each}
    </Select.Group>
  </Select.Content>
</Select.Root>

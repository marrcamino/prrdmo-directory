<script lang="ts">
  import { POSITION_TYPE_MAP } from "$lib/ts/constant";
  import { triggerLabel } from "$lib/components/table/header/filters";
  import * as Select from "$lib/components/ui/select/index.js";
  import { getPositionDivisionContext } from "$routes/positions/contex.svelte";

  const statusMap = Object.entries(POSITION_TYPE_MAP).map(([value, label]) => ({
    value,
    label,
  }));

  let value = $state("5");

  const context = getPositionDivisionContext();

  const triggerContent = $derived(
    statusMap.find((f) => f.value === value)?.label ?? "All Type"
  );
</script>

<Select.Root
  type="single"
  bind:value
  onValueChange={() => {
    context.filterPosition(value);
  }}
>
  <Select.Trigger
    class="relative w-[120px] text-xs px-2"
    size="sm"
    title={triggerContent}
  >
    <span class="truncate">{triggerContent}</span>
    {@html triggerLabel("Type")}
  </Select.Trigger>
  <Select.Content>
    <Select.Group>
      <Select.Label>Employee Type</Select.Label>
      <Select.Item value={"5"} label={"All Type"}>All Type</Select.Item>
      {#each statusMap as status (status.value)}
        <Select.Item value={status.value} label={status.label}>
          {status.label}
        </Select.Item>
      {/each}
    </Select.Group>
  </Select.Content>
</Select.Root>

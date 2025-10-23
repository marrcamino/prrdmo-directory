<script lang="ts">
  import { getGlobalContext } from "$lib/app.context.svelte";
  import { triggerLabel } from "$lib/components/table/header/filters";
  import * as Select from "$lib/components/ui/select/index.js";
  import { getEmployeeContext } from "$routes/employee/context.svelte";
  import { getPositionDivisionContext } from "$routes/positions/contex.svelte";
  import { untrack } from "svelte";
  import { EMPLOYEE_STATUS_TYPE_MAP } from "$lib/ts/constant";

  const statusMap = Object.entries(EMPLOYEE_STATUS_TYPE_MAP).map(
    ([value, label]) => ({
      value,
      label,
    })
  );

  const globalContext = getGlobalContext();
  const context = getEmployeeContext();
  const positionContext = getPositionDivisionContext();

  const triggerContent = $derived(
    statusMap.find((f) => f.value === globalContext.employmentStatus)?.label ??
      "Status"
  );

  $effect(() => {
    if (globalContext.employmentStatus) {
      untrack(() => {
        context.setEmployeeStatus(
          globalContext.employmentStatus,
          positionContext.origPositions
        );
      });
    }
  });
</script>

<Select.Root type="single" bind:value={globalContext.employmentStatus}>
  <Select.Trigger
    class="w-[100px] relative text-xs px-2"
    size="sm"
    title={triggerContent}
  >
    {triggerContent}

    {@html triggerLabel("Status")}
  </Select.Trigger>
  <Select.Content>
    <Select.Group>
      <Select.Label>Employee Status</Select.Label>
      {#each statusMap as status (status.value)}
        <Select.Item value={status.value} label={status.label}>
          {status.label}
        </Select.Item>
      {/each}
    </Select.Group>
  </Select.Content>
</Select.Root>

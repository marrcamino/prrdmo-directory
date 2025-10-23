<script lang="ts">
  import { getGlobalContext } from "$lib/app.context.svelte";
  import { EMPLOYEE_STATUS_TYPE_MAP } from "$lib/ts/constant";
  import * as Select from "$lib/components/ui/select/index.js";
  import { getEmployeeContext } from "$routes/employee/context.svelte";
  import { getPositionDivisionContext } from "$routes/positions/contex.svelte";

  const statusMap = Object.entries(EMPLOYEE_STATUS_TYPE_MAP).map(
    ([value, label]) => ({
      value,
      label,
    })
  );

  const globalContext = getGlobalContext();
  const employeeContext = getEmployeeContext();
  const positionContext = getPositionDivisionContext();

  const triggerContent = $derived(
    statusMap.find((f) => f.value === globalContext.employmentStatus)?.label ??
      "Status"
  );
</script>

<Select.Root type="single" bind:value={globalContext.employmentStatus}>
  <Select.Trigger
    class="relative text-xs gap-1 px-2 data-[size=default]:h-7 uppercase"
    title={triggerContent}
  >
    {triggerContent}
  </Select.Trigger>
  <Select.Content>
    <Select.Group>
      <Select.Label>Filter Status</Select.Label>
      {#each statusMap as status (status.value)}
        <Select.Item
          value={status.value}
          label={status.label}
          onclick={() => {
            const key = globalContext.employmentStatus;
            employeeContext.setEmployeeStatus(
              key,
              $state.snapshot(positionContext.origPositions)
            );
          }}
        >
          {status.label}
        </Select.Item>
      {/each}
    </Select.Group>
  </Select.Content>
</Select.Root>

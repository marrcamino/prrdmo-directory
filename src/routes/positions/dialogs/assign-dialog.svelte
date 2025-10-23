<script lang="ts">
  import { Button } from "$lib/components/ui/button/index.js";
  import * as Command from "$lib/components/ui/command/index.js";
  import * as Dialog from "$lib/components/ui/dialog/index.js";
  import MyDialog from "$lib/components/ui/dialog/my-dialog.svelte";
  import * as Popover from "$lib/components/ui/popover/index.js";
  import { cn, formatFullName } from "$lib/utils.js";
  import { getEmployeeContext } from "$routes/employee/context.svelte";
  import CheckIcon from "@lucide/svelte/icons/check";
  import { ChevronsUpDownIcon, Loader } from "@lucide/svelte";
  import { tick, untrack } from "svelte";
  import { getPositionDivisionContext } from "../contex.svelte";
  import { toast } from "svelte-sonner";

  const context = getPositionDivisionContext();
  const employeeContext = getEmployeeContext();

  let open = $state(false);
  let value = $state("");
  let isSaving = $state(false);
  let triggerRef = $state<HTMLButtonElement>(null!);

  let unassignedEmployees = $derived.by(() => {
    return employeeContext.origEmployees.filter((e) => {
      // Always include the "selected" employee
      if (value && e.employee_pk === Number(value)) return true;

      // Otherwise, only include if no position is assigned to this employee
      return !context.positions.some((p) => p.employee_fk === e.employee_pk);
    });
  });

  const selectedValue = $derived.by(() => {
    const emp = employeeContext.origEmployees.find(
      (e) => String(e.employee_pk) === value
    );

    if (!emp) return undefined;

    return formatFullName({
      lastName: emp.lastname,
      firstName: emp.firstname,
      middleName: emp.middlename,
      nameExtension: emp.extension,
    });
  });

  $effect(() => {
    if (context.assignDialogId) {
      untrack(() => {
        value = String(context.assignDialogId);
      });
    }
  });

  // We want to refocus the trigger button when the user selects
  // an item from the list so users can continue navigating the
  // rest of the form with the keyboard.
  function closeAndFocusTrigger() {
    open = false;
    tick().then(() => {
      triggerRef.focus();
    });
  }

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault(); // stop the browser from refreshing

    try {
      isSaving = true;
      const positionId = context.selectedPositionId;
      if (!positionId) return;

      const employeeId = value ? Number(value) : null;

      const res = await fetch(
        `${BASE_URL}/api/position/${positionId}/assignee`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ employee_id: employeeId }),
        }
      );

      if (res.ok) {
        // const data = await res.json();
        toast.success("Changes saved");
        context.updateAssignee(positionId, employeeId, selectedValue);
        await tick();
        context.assignDialog = false;
        return;
      }

      toast.error("Unable to update changes");
      console.error("Failed:", await res.json());
    } finally {
      isSaving = false;
    }
  }
</script>

<MyDialog
  bind:open={context.assignDialog}
  class="w-[425px]"
  onOpenChange={(currState) => {
    // Para ma complete close and dropdown
    // Open man gud daan ang dropdown kung dili e close ni user ang dropdown before e close kining dialog
    if (!currState) open = false;
  }}
  onOpenChangeComplete={(open) => {
    if (open) return;

    context.selectedPositionId = null;
    context.assignDialogId = null;
    value = "";
  }}
>
  <Dialog.Header>
    <Dialog.Title>Edit Position Assignment</Dialog.Title>
    <Dialog.Description
      >Select or update the employee assigned to this position.</Dialog.Description
    >
  </Dialog.Header>
  <form onsubmit={handleSubmit}>
    <div class="text-right">
      <span class="select-none text-sm font-medium leading-6 text-left block"
        >Assigned Employee</span
      >
      <Popover.Root bind:open>
        <Popover.Trigger bind:ref={triggerRef}>
          {#snippet child({ props })}
            <Button
              {...props}
              data-no-value={value ? null : ""}
              variant="outline"
              class="w-full justify-between data-[no-value]:text-muted-foreground data-[no-value]:hover:text-muted-foreground"
              role="combobox"
              aria-expanded={open}
            >
              {selectedValue || "Select an employee..."}
              <ChevronsUpDownIcon class="opacity-50" />
            </Button>
          {/snippet}
        </Popover.Trigger>
        <Popover.Content class="w-[372px] p-0">
          <Command.Root>
            <Command.Input placeholder="Search employee..." />
            <Command.List>
              <Command.Empty>No employee found</Command.Empty>
              <Command.Group>
                {#each unassignedEmployees as employee (employee.employee_pk)}
                  {@const fullname = formatFullName({
                    lastName: employee.lastname,
                    firstName: employee.firstname,
                    middleName: employee.middlename,
                    nameExtension: employee.extension,
                  })}
                  <Command.Item
                    value={String(employee.employee_pk)}
                    keywords={[fullname]}
                    onSelect={() => {
                      value = String(employee.employee_pk);
                      closeAndFocusTrigger();
                    }}
                  >
                    <CheckIcon
                      class={cn(
                        value !== String(employee.employee_pk) &&
                          "text-transparent"
                      )}
                    />
                    {fullname}
                  </Command.Item>
                {/each}
              </Command.Group>
            </Command.List>
          </Command.Root>
        </Popover.Content>
      </Popover.Root>

      <Button
        size="sm"
        type="button"
        variant="ghost"
        class="text-right mt-2"
        onclick={() => {
          value = "";
        }}>Clear Selection</Button
      >
    </div>
    <Dialog.Footer class="mt-4">
      <Button
        type="button"
        variant="outline"
        onclick={() => {
          context.assignDialog = false;
        }}>Cancel</Button
      >
      <Button type="submit" disabled={isSaving}>
        {#if isSaving}
          <Loader class="animate-spin" />
        {/if}
        <span> Save Changes</span>
      </Button>
    </Dialog.Footer>
  </form>
</MyDialog>

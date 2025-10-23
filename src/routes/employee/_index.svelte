<script lang="ts">
  import RouteContent from "$lib/components/route-content.svelte";
  import SearchInput from "$lib/components/search-input.svelte";
  import { Badge } from "$lib/components/ui/badge/index.js";
  import { getPositionDivisionContext } from "$routes/positions/contex.svelte";
  import { onMount, tick } from "svelte";
  import { setProfileContext } from "./alter-profile-section.svelte";
  import { getEmployeeContext } from "./context.svelte";
  import AlterEmployee from "./dialogs/alter-employee.svelte";
  import EmployeeTbl from "./employee-tbl.svelte";
  import InfoSheet from "./info-sheet.svelte";
  import BirthdayList from "$lib/components/print/birthday-list.svelte";
  import * as DropdownMenu from "$lib/components/ui/dropdown-menu/index.js";
  import { buttonVariants } from "$lib/components/ui/button";
  import { Printer } from "@lucide/svelte";
  import {
    type BirthdayPrintSelected,
    birthdayPrintTypeMap,
  } from "$lib/components/print/birthday-list.svelte";
  import EmployeeList from "$lib/components/print/employee-list.svelte";
  import { type PositionKey } from "$lib/ts/constant";

  const context = getEmployeeContext();
  const positionContext = getPositionDivisionContext();

  type SelectedPrintType = "birthday" | "employee" | null;

  // Dialog States
  let customEmployeeReportDialog = $state(false);
  let customBirthdayReportDialog = $state(false);

  let selectedPrintType: SelectedPrintType = $state(null);
  let birthdaySelectedValue: BirthdayPrintSelected = $state("upcoming");
  let printEmpType: PositionKey[] = $state([1]);

  let totalActiveEmployee = $derived(
    positionContext.origPositions.filter((p) => p.employee_fk)
  );

  const employeePrints = [
    { label: "All Employees", value: [1, 2, 3, 4] as PositionKey[] },
    { label: "Permanent", value: [1] as PositionKey[] },
    { label: "Job Order & COS", value: [3, 4] as PositionKey[] },
    { label: "Custom", value: null },
  ];

  let totalBirthdayToday = $derived.by(() => {
    const ids = new Set(totalActiveEmployee.map((e) => e.employee_fk));

    const employees = $state.snapshot(context.origEmployees);
    const today = new Date().toISOString().split("T")[0];

    return employees
      .filter((e) => ids.has(e.employee_pk))
      .filter((e) => e.birthday?.slice(5) === today.slice(5));
  });

  setProfileContext();

  onMount(() => {
    context.setEmployeeStatus(
      "active",
      $state.snapshot(positionContext.origPositions)
    );
  });
</script>

<svelte:head>
  <title>Employee</title>
</svelte:head>

<RouteContent contentHeight="100dvh - 52px">
  {#if selectedPrintType === "birthday"}
    <BirthdayList
      bind:printSelected={birthdaySelectedValue}
      bind:dialogState={customBirthdayReportDialog}
    />
  {:else}
    <EmployeeList
      bind:positionType={printEmpType}
      bind:dialogState={customEmployeeReportDialog}
    />
  {/if}

  {#snippet header()}
    <div class="font-bold">Employees</div>
    <div class="ml-2">
      <Badge variant="secondary">
        <span class="-translate-y-[1px]"
          >{totalActiveEmployee.length} Active</span
        >
      </Badge>
      <Badge variant="secondary">
        <span class="-translate-y-[1px]"
          >{totalBirthdayToday.length} Birthday Today</span
        >
      </Badge>
    </div>
    <div class="ml-auto"><AlterEmployee /></div>
  {/snippet}
  <div class="px-2 print:hidden">
    <div class="pt-3 flex gap-2 sticky top-0 bg-background z-[1] pb-2">
      <SearchInput
        bind:value={context.searchValue}
        placeholder="Search name or birthday"
      />

      <DropdownMenu.Root>
        <DropdownMenu.Trigger
          class={buttonVariants({
            variant: "secondary",
            size: "sm",
            class: "ml-auto",
          })}><Printer />Print Report</DropdownMenu.Trigger
        >
        <DropdownMenu.Content align="end">
          <DropdownMenu.Group>
            <DropdownMenu.Label>Birthday List</DropdownMenu.Label>
            {#each birthdayPrintTypeMap as type}
              <DropdownMenu.Item
                class="cursor-pointer"
                onclick={async () => {
                  selectedPrintType = "birthday";
                  birthdaySelectedValue = type.value;
                  await tick();
                  if (type.value !== "custom") {
                    window.print();
                  } else customBirthdayReportDialog = true;
                }}
              >
                {type.label}
              </DropdownMenu.Item>
            {/each}
          </DropdownMenu.Group>

          <DropdownMenu.Separator />
          <DropdownMenu.Group>
            <DropdownMenu.Label>Employee</DropdownMenu.Label>
            {#each employeePrints as employeePrint}
              <DropdownMenu.Item
                class="cursor-pointer"
                onclick={async () => {
                  selectedPrintType = "employee";
                  await tick();
                  if (!employeePrint.value) {
                    customEmployeeReportDialog = true;
                    return;
                  }

                  printEmpType = employeePrint.value;
                  await tick();
                  window.print();
                }}
              >
                {employeePrint.label}
              </DropdownMenu.Item>
            {/each}
          </DropdownMenu.Group>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    </div>
    <div class="pb-8">
      <EmployeeTbl />
    </div>
  </div>
</RouteContent>

<InfoSheet />

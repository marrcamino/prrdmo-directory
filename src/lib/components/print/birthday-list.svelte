<script module lang="ts">
  export const birthdayPrintTypeMap = [
    { label: "Upcoming Birthdays", value: "upcoming" },
    { label: "Current Month Birthdays", value: "current-month" },
    { label: "All Employees with Birthday", value: "all" },
    { label: "Custom", value: "custom" },
  ] as const;
  export type BirthdayPrintSelected =
    (typeof birthdayPrintTypeMap)[number]["value"];
</script>

<script lang="ts">
  import { getGlobalContext } from "$lib/app.context.svelte";
  import { Checkbox } from "$lib/components/ui/checkbox/index.js";
  import * as Dialog from "$lib/components/ui/dialog/index.js";
  import MyDialog from "$lib/components/ui/dialog/my-dialog.svelte";
  import * as DropdownMenu from "$lib/components/ui/dropdown-menu/index.js";
  import { Label } from "$lib/components/ui/label/index.js";
  import * as Select from "$lib/components/ui/select/index.js";
  import * as Table from "$lib/components/ui/table/index.js";
  import { formatDate } from "$lib/utils";
  import { getEmployeeContext } from "$routes/employee/context.svelte";
  import { getPositionDivisionContext } from "$routes/positions/contex.svelte";
  import { Printer } from "@lucide/svelte";
  import { tick } from "svelte";
  import { Button } from "../ui/button";
  import Header from "./header.svelte";
  import OrientationToggler from "./orientation-toggler.svelte";
  import PrintWrapper from "./print-wrapper.svelte";

  const months = [
    { value: "0", label: "January" },
    { value: "1", label: "February" },
    { value: "2", label: "March" },
    { value: "3", label: "April" },
    { value: "4", label: "May" },
    { value: "5", label: "June" },
    { value: "6", label: "July" },
    { value: "7", label: "August" },
    { value: "8", label: "September" },
    { value: "9", label: "October" },
    { value: "10", label: "November" },
    { value: "11", label: "December" },
  ] as const;

  interface Props {
    dialogState?: boolean;
    printSelected?: BirthdayPrintSelected;
    dashboardOnly?: boolean;
  }

  let {
    dialogState = $bindable(false),
    printSelected = $bindable("upcoming"),
    dashboardOnly,
  }: Props = $props();

  const context = getGlobalContext();
  const employeeContext = getEmployeeContext();
  const positionContext = getPositionDivisionContext();

  let open = $state(false);
  let withRowNumbers = $state(false);
  let withPosition = $state(false);
  let selectedMonth: (typeof months)[number]["value"] = $state(
    new Date().getMonth().toString() as any
  );

  let listOfEmployees: Employee[] = $derived.by(() => {
    selectedMonth;

    switch (printSelected) {
      case "upcoming":
        return $state.snapshot(context.totalUpcomingBirthdays);
      case "current-month":
        return getCurrentMonthBidthdays();
      case "all":
        return getEmployeeWithBirthday();
      default:
        return getEmployeeBirthdayByMonth(Number(selectedMonth));
    }
  });

  const triggerContentPrintType = $derived(
    birthdayPrintTypeMap.find((f) => f.value === printSelected)?.label ??
      "Custom"
  );
  const triggerContentSelectedMonth = $derived(
    months.find((f) => f.value === selectedMonth)?.label ?? "Select Month"
  );

  function getCurrentMonthBidthdays() {
    const empIds = new Set(
      positionContext.origPositions
        .filter((p) => p.employee_fk)
        .map((p) => p.employee_fk) as number[]
    );

    const today = new Date();

    return employeeContext.origEmployees.filter(
      (emp) =>
        empIds.has(emp.employee_pk) &&
        new Date(emp.birthday).getMonth() === today.getMonth()
    );
  }

  function getEmployeeWithBirthday() {
    const empIds = new Set(
      positionContext.origPositions
        .filter((p) => p.employee_fk)
        .map((p) => p.employee_fk) as number[]
    );

    return employeeContext.origEmployees.filter((emp) =>
      empIds.has(emp.employee_pk)
    );
  }

  function getEmployeeBirthdayByMonth(month: number) {
    const empIds = new Set(
      positionContext.origPositions
        .filter((p) => p.employee_fk)
        .map((p) => p.employee_fk) as number[]
    );

    return employeeContext.origEmployees.filter(
      (emp) =>
        empIds.has(emp.employee_pk) &&
        new Date(emp.birthday).getMonth() === month
    );
  }
</script>

<PrintWrapper visible={dashboardOnly}>
  <div class="hidden print:block pb-6 place-self-center">
    <Header />
  </div>

  <div class="hidden print:block">
    <div class="text-center mb-4">
      {#if printSelected !== "custom"}
        {#if printSelected === "upcoming"}
          List of Upcoming Birthdays for the Month of {new Date().toLocaleString(
            "default",
            { month: "long" }
          )}
        {:else if printSelected === "current-month"}
          List of Birthdays for the Month of {new Date().toLocaleString(
            "default",
            { month: "long" }
          )}
        {:else}
          List of All Employees with Birthday
        {/if}
      {:else}
        List of Birthdays for the Month of
        {months.find((m) => m.value === selectedMonth)?.label}
      {/if}
    </div>
  </div>
  <Table.Root class="w-full print:w-full">
    {#if dashboardOnly}
      <Table.Caption class="print:hidden"
        >A list of upcoming birthdays for this month. <DropdownMenu.Root
          bind:open
        >
          <DropdownMenu.Trigger class="cursor-pointer underline">
            Print Report
          </DropdownMenu.Trigger>
          <DropdownMenu.Content>
            <DropdownMenu.Group>
              {#each birthdayPrintTypeMap as type}
                <DropdownMenu.Item
                  class="cursor-pointer"
                  onclick={async () => {
                    printSelected = type.value;
                    await tick();
                    if (type.value !== "custom") {
                      window.print();
                    } else dialogState = true;
                  }}
                >
                  {type.label}
                </DropdownMenu.Item>
              {/each}
            </DropdownMenu.Group>
          </DropdownMenu.Content>
        </DropdownMenu.Root>
      </Table.Caption>
    {/if}

    <Table.Header>
      {@render tableHeader(false, withRowNumbers, withPosition)}
      {#if dashboardOnly}
        {@render tableHeader(true)}
      {/if}
    </Table.Header>
    <Table.Body class="hidden print:table-row-group">
      {@render tableContent(listOfEmployees, withRowNumbers, withPosition)}
    </Table.Body>
    {#if dashboardOnly}
      <Table.Body class="print:hidden">
        {@render tableContent(context.totalUpcomingBirthdays)}
      </Table.Body>
    {/if}
  </Table.Root>

  <MyDialog
    bind:open={dialogState}
    onOpenChangeComplete={(open) => {
      if (!open) {
        withPosition = false;
        withRowNumbers = false;
        selectedMonth = new Date().getMonth().toString() as any;
      }
    }}
  >
    <Dialog.Header>
      <Dialog.Title>Print Birthday List</Dialog.Title>
      <Dialog.Description>
        Select options or choose a month and select which columns to include
        before printing the birthday list
      </Dialog.Description>
    </Dialog.Header>
    <div>
      <div class="flex items-center gap-2">
        <div>
          {@render dropdownLabel("Report Types")}

          <Select.Root type="single" bind:value={printSelected}>
            <Select.Trigger class="w-[235px]">
              {triggerContentPrintType}
            </Select.Trigger>
            <Select.Content>
              <Select.Group>
                <Select.Label>Report Types</Select.Label>
                {#each birthdayPrintTypeMap as printType (printType.value)}
                  <Select.Item value={printType.value} label={printType.label}>
                    {printType.label}
                  </Select.Item>
                {/each}
              </Select.Group>
            </Select.Content>
          </Select.Root>
        </div>

        <div>
          {@render dropdownLabel("Select Month")}

          <Select.Root
            type="single"
            bind:value={selectedMonth}
            disabled={printSelected !== "custom"}
          >
            <Select.Trigger class="w-[125px]">
              {triggerContentSelectedMonth}
            </Select.Trigger>
            <Select.Content>
              <Select.Group>
                <Select.Label>Select Month</Select.Label>
                {#each months as month (month.value)}
                  <Select.Item value={month.value} label={month.label}>
                    {month.label}
                  </Select.Item>
                {/each}
              </Select.Group>
            </Select.Content>
          </Select.Root>
        </div>
        <div class="block">
          {@render dropdownLabel("Print Orientation")}
          <OrientationToggler />
        </div>
      </div>

      <div class="mt-6">
        <div>
          <div class="text-sm mb-2 text-muted-foreground">
            Columns to Include
          </div>
          <div class="flex flex-col gap-2">
            <div class="flex items-center gap-3">
              <Checkbox
                id="row-check-all"
                onCheckedChange={(open) => {
                  withRowNumbers = open;
                  withPosition = open;
                }}
              />
              <Label for="row-check-all">All Columns</Label>
            </div>
            <div class="flex items-center gap-3">
              <Checkbox id="row-num" bind:checked={withRowNumbers} />
              <Label for="row-num">Row Numbers</Label>
            </div>
            <div class="flex items-center gap-3">
              <Checkbox id="row-names" disabled checked />
              <Label for="row-names">Name Details</Label>
            </div>
            <div class="flex items-center gap-3">
              <Checkbox id="row-birthday" disabled checked />
              <Label for="row-birthday">Birthday</Label>
            </div>
            <div class="flex items-center gap-3">
              <Checkbox id="row-position" bind:checked={withPosition} />
              <Label for="row-position">Position</Label>
            </div>
          </div>
        </div>
      </div>
    </div>
    <Dialog.Footer>
      <Button variant="secondary" onclick={() => (dialogState = false)}>
        Close
      </Button>
      <Button
        onclick={async () => {
          window.print();
          await tick();
        }}
      >
        <Printer /> Print Report
      </Button>
    </Dialog.Footer>
  </MyDialog>
</PrintWrapper>
{#snippet tableContent(
  employees: Employee[],
  withNumbers: boolean = false,
  withPost: boolean = false
)}
  {#each employees as emp, i (emp.employee_pk)}
    <Table.Row>
      {#if withNumbers}
        <Table.Cell>{i + 1}</Table.Cell>
      {/if}
      <Table.Cell>{emp.lastname}</Table.Cell>
      <Table.Cell>{emp.firstname}</Table.Cell>
      <Table.Cell>{emp.middlename}</Table.Cell>
      <Table.Cell>{formatDate(emp.birthday, { format: "long" })}</Table.Cell>

      {#if withPost}
        <Table.Cell>
          <div class="whitespace-normal break-words w-full">
            {positionContext.getTitle(emp.employee_pk)}
          </div>
        </Table.Cell>
      {/if}
    </Table.Row>
  {:else}
    <Table.Row>
      <Table.Cell colspan={4} class="text-center">
        No employees found.
      </Table.Cell>
    </Table.Row>
  {/each}
{/snippet}

{#snippet tableHeader(
  asDashbaord: boolean,
  withNumbers: boolean = false,
  withPost: boolean = false
)}
  <Table.Row
    data-dashboard={asDashbaord ? "" : undefined}
    class="data-[dashboard]:print:hidden data-[dashboard]:table-row hidden print:table-row"
  >
    {#if withNumbers}
      <Table.Head>NO.</Table.Head>
    {/if}
    <Table.Head>LAST NAME</Table.Head>
    <Table.Head>FIRST NAME</Table.Head>
    <Table.Head>MIDDLE NAME</Table.Head>
    <Table.Head>BIRTHDAY</Table.Head>
    {#if withPost}
      <Table.Head>POSITION</Table.Head>
    {/if}
  </Table.Row>
{/snippet}

{#snippet dropdownLabel(text: string)}
  <span
    class="flex select-none items-center gap-2 text-sm font-medium leading-6 peer-disabled:cursor-not-allowed peer-disabled:opacity-50 group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50"
    >{text}</span
  >
{/snippet}

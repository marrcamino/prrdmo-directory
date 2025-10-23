<script lang="ts">
  import { Checkbox } from "$lib/components/ui/checkbox/index.js";
  import * as Dialog from "$lib/components/ui/dialog/index.js";
  import MyDialog from "$lib/components/ui/dialog/my-dialog.svelte";
  import { Label } from "$lib/components/ui/label/index.js";
  import * as Table from "$lib/components/ui/table/index.js";
  import { formatDate, formatPhone } from "$lib/utils";
  import { getEmployeeContext } from "$routes/employee/context.svelte";
  import { getPositionDivisionContext } from "$routes/positions/contex.svelte";
  import { Printer } from "@lucide/svelte";
  import { tick, untrack } from "svelte";
  import { type PositionKey, POSITION_TYPE_MAP } from "../../ts/constant";
  import { Button } from "../ui/button";
  import Header from "./header.svelte";
  import OrientationToggler from "./orientation-toggler.svelte";
  import PrintWrapper from "./print-wrapper.svelte";

  const employeeContext = getEmployeeContext();
  const positionContext = getPositionDivisionContext();

  interface Props {
    positionType?: PositionKey[];
    columns?: Columns;
    dialogState?: boolean;
  }

  /** Always naa ang values na name and positions */
  const columnsArray = [
    "name",
    "position",
    "division",
    "birthday",
    "address",
    "contact",
    "email",
    "NO",
  ] as const;

  type Columns = (typeof columnsArray)[number][];

  function togglePositionType(key: PositionKey, checked: boolean) {
    if (!checked) {
      positionType = positionType.filter((p) => p !== key);
      return;
    }

    if (!positionType.includes(key)) {
      positionType = [...positionType, key];
    }
  }

  function toggleColumn(column: Columns[number], checked: boolean) {
    if (!checked) {
      columns = columns.filter((c) => c !== column);
      return;
    }

    if (!columns.includes(column)) {
      columns = [...columns, column];
    }
  }

  let {
    positionType = $bindable([1]),
    columns = ["name", "position"],
    dialogState = $bindable(false),
  }: Props = $props();

  let employees = $derived.by(() => {
    positionType;

    let returnValue: Employee[] = [];

    untrack(() => {
      if (!positionType.length) {
        const employee_fks = new Set(
          positionContext.origPositions
            .filter((p) => p.employee_fk)
            .map((p) => p.employee_fk as number)
        );

        returnValue = employeeContext.origEmployees.filter((e) =>
          employee_fks.has(e.employee_pk)
        );
        return;
      }

      const employee_fks = new Set(
        positionContext.origPositions
          .filter(
            (p) => p.employee_fk && positionType.includes(p.position_type)
          )
          .map((p) => p.employee_fk as number)
      );

      returnValue = employeeContext.origEmployees.filter((e) =>
        employee_fks.has(e.employee_pk)
      );
    });

    return returnValue;
  });
</script>

<PrintWrapper>
  <div class="hidden print:block pb-6 place-self-center">
    <Header />
  </div>
  <Table.Root class="w-full print:w-full">
    <Table.Header>
      <Table.Row>
        {#if columns.includes("NO")}<Table.Head>NO.</Table.Head>{/if}
        <Table.Head>LAST NAME</Table.Head>
        <Table.Head>FIRST NAME</Table.Head>
        <Table.Head>MIDDLE NAME</Table.Head>
        <Table.Head>POSITION</Table.Head>
        {#if columns.includes("division")}<Table.Head>DIVISION</Table.Head>{/if}
        {#if columns.includes("birthday")}<Table.Head>BIRTHDAY</Table.Head>{/if}
        {#if columns.includes("address")}<Table.Head>ADDRESS</Table.Head>{/if}
        {#if columns.includes("contact")}<Table.Head>CONTACT</Table.Head>{/if}
        {#if columns.includes("email")}<Table.Head>EMAIL</Table.Head>{/if}
      </Table.Row>
    </Table.Header>
    <Table.Body>
      {#each employees as employee, i}
        <Table.Row>
          {#if columns.includes("NO")}<Table.Cell>{i + 1}</Table.Cell>{/if}
          <Table.Cell>{employee.lastname}</Table.Cell>
          <Table.Cell>{employee.firstname}</Table.Cell>
          <Table.Cell>{employee.middlename}</Table.Cell>
          <Table.Cell>
            <div class="whitespace-normal break-words w-full">
              {positionContext.getTitle(employee.employee_pk)}
            </div>
          </Table.Cell>

          {#if columns.includes("division")}
            <Table.Cell>
              <div class="whitespace-normal break-words w-full">
                {positionContext.getDivision(
                  employee.employee_pk,
                  "employee_fk"
                )?.division_title || ""}
              </div>
            </Table.Cell>
          {/if}
          {#if columns.includes("birthday")}
            <Table.Cell>{formatDate(employee.birthday)}</Table.Cell>
          {/if}
          {#if columns.includes("address")}
            <Table.Cell>
              <div class="whitespace-normal break-words w-full">
                {employee.address}
              </div>
            </Table.Cell>
          {/if}

          {#if columns.includes("contact")}
            <Table.Cell
              >{employee.phone_num ? formatPhone(employee.phone_num) : ""}
            </Table.Cell>
          {/if}
          {#if columns.includes("email")}
            <Table.Cell>{employee.email}</Table.Cell>
          {/if}
        </Table.Row>
      {/each}
    </Table.Body>
  </Table.Root>
</PrintWrapper>
<MyDialog bind:open={dialogState}>
  <Dialog.Header>
    <Dialog.Title>Print List of Employee</Dialog.Title>
    <Dialog.Description>
      Select type or columns to include before printing the list of employees.
    </Dialog.Description>
  </Dialog.Header>
  <div>
    <div>
      <Label for="print-orientation" class="mb-1">Print Orientation</Label>
      <OrientationToggler />
    </div>
    <div class="flex gap-6 mt-4">
      <div class="flex gap-1 flex-col min-w-[220px]">
        <div class="text-muted-foreground font-semibold text-sm">
          Position Type
        </div>
        <div class="flex items-center gap-3">
          <Checkbox
            id="allPositionKey"
            checked={positionType.length === 4}
            onCheckedChange={(checked) => {
              if (!checked) {
                positionType = [];
                return;
              }
              positionType = [1, 2, 3, 4];
            }}
          />
          <Label for="allPositionKey">All Type</Label>
        </div>
        {#each Object.entries(POSITION_TYPE_MAP) as [key, value]}
          <div class="flex items-center gap-3">
            <Checkbox
              id={"positionKey_" + key}
              checked={positionType.includes(Number(key) as 1 | 2 | 3 | 4)}
              onCheckedChange={(checked) =>
                togglePositionType(Number(key) as PositionKey, checked)}
            />
            <Label for={"positionKey_" + key}>{value}</Label>
          </div>
        {/each}

        {#if !positionType.length}
          <div>
            <p class="text-xs text-red-600 mt-1">
              Please select at least one position type.
            </p>
          </div>
        {/if}
      </div>

      <div class="flex gap-1 flex-col">
        <div class="text-muted-foreground font-semibold text-sm">Columns</div>

        <div class="flex items-center gap-3">
          <Checkbox
            id="allColumns"
            checked={columns.length === 8}
            onCheckedChange={(checked) => {
              if (!checked) {
                columns = ["name", "position"];
                return;
              }

              columns = [
                "name",
                "position",
                "division",
                "birthday",
                "address",
                "contact",
                "email",
                "NO",
              ];
            }}
          />
          <Label for="allColumns">All Columns</Label>
        </div>

        {#each columnsArray as column}
          <div class="flex items-center gap-3">
            <Checkbox
              id={"check_" + column}
              checked={columns.includes(column)}
              disabled={column === "name" || column === "position"}
              onCheckedChange={(checked) => toggleColumn(column, checked)}
            />
            <Label for={"check_" + column} class="capitalize">{column}</Label>
          </div>
        {/each}
      </div>
    </div>
  </div>
  <Dialog.Footer>
    <Button
      variant="secondary"
      onclick={() => {
        dialogState = false;
      }}
    >
      Close</Button
    >
    <Button
      disabled={!positionType.length}
      onclick={async () => {
        window.print();
        await tick();
      }}><Printer /> Print Report</Button
    >
  </Dialog.Footer>
</MyDialog>

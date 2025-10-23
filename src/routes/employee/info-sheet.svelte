<script lang="ts">
  import * as AlertDialog from "$lib/components/ui/alert-dialog/index.js";
  import * as Avatar from "$lib/components/ui/avatar/index.js";
  import { Button, buttonVariants } from "$lib/components/ui/button/index.js";
  import MyDialog from "$lib/components/ui/dialog/my-dialog.svelte";
  import { ScrollArea } from "$lib/components/ui/scroll-area/index.js";
  import { SheetTrigger } from "$lib/components/ui/sheet";
  import * as Sheet from "$lib/components/ui/sheet/index.js";
  import { formatDate, formatFullName } from "$lib/utils";
  import { getPositionDivisionContext } from "$routes/positions/contex.svelte";
  import {
    Camera,
    Pencil,
    TriangleAlert,
    UserRound,
    CircleAlert,
  } from "@lucide/svelte";
  import { tick, untrack } from "svelte";
  import { toast } from "svelte-sonner";
  import { fade, slide } from "svelte/transition";
  import { getEmployeeContext } from "./context.svelte";
  import AlterEmployee from "./dialogs/alter-employee.svelte";
  import AlterProfile from "./dialogs/alter-profile.svelte";
  import TblCellEmpType from "../../lib/components/table/tbl-cell-emp-type.svelte";
  import TblCellStatus from "./table-cell/tbl-cell-status.svelte";

  const context = getEmployeeContext();
  const positionContext = getPositionDivisionContext();

  let isDeleting = $state(false);
  let dialogOpen = $state(false);
  let isEditing = $state(false);
  let emp: Employee | null = $state(null);
  let positionTitle = $derived.by(() => {
    if (!emp) return;
    return positionContext.getTitle(emp.employee_pk);
  });

  async function deleteEmployee() {
    if (!context.idToAlter) return;

    try {
      isDeleting = true;
      const res = await fetch(`${BASE_URL}/api/employee/${context.idToAlter}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        toast.error("Failed to delete employee");
        console.error(await res.json());
        return;
      }

      toast.success("Successfully Deleted");

      context.remove(context.idToAlter);
      await tick();
      dialogOpen = false;
      await tick();
      context.infoSheet = false;
    } finally {
      isDeleting = false;
    }
  }

  function formatPhoneNumber(phoneNum: number): string {
    const str = `0${phoneNum}`;
    return `${str.slice(0, 4)}-${str.slice(4, 7)}-${str.slice(7, 11)}`;
  }

  $effect(() => {
    // Get employee when the sheet is open
    if (context.infoSheet) {
      untrack(() => {
        const theEmp = $state.snapshot(context.getEmployee());
        emp = theEmp ?? null;
      });
    }
  });
</script>

<Sheet.Root
  bind:open={context.infoSheet}
  onOpenChangeComplete={(open) => {
    if (!open) {
      isEditing = false;
      context.idToAlter = null;
    }
  }}
>
  <Sheet.Content
    class="p-0 border-0"
    onOpenAutoFocus={(e) => e.preventDefault()}
    onCloseAutoFocus={(e) => e.preventDefault()}
  >
    <ScrollArea class="h-dvh w-full">
      <div class="h-full flex flex-col">
        <div
          style="background-image: url('./bg.jpg');"
          class="w-full min-h-20 relative bg-cover bg-center"
        >
          <button
            title="edit profile"
            class="rounded-full peer p-1 bg-background aspect-square h-6 absolute -bottom-10 left-[75px] z-20 shadow cursor-pointer"
            onclick={() => {
              context.alterProfile = true;
            }}
          >
            <Camera class="size-4 m-auto" />
          </button>

          <Avatar.Root
            class="z-10 border-4 cursor-pointer border-background size-20 shadow-lg absolute -bottom-1/2 left-5 peer-hover:brightness-110 transition-[filter]"
            onclick={() => {
              if (!emp?.profile) return;
              context.imageToPreview = emp.profile;
              context.imageToPreviewDialog = true;
            }}
          >
            {#if emp?.profile}
              <Avatar.Image
                src={emp.profile}
                alt="profile"
                id="info-sheet-profile"
              />

              <Avatar.Fallback
                ><UserRound class="size-8 text-muted-foreground" />
              </Avatar.Fallback>
            {:else}
              <div class="size-full flex bg-background">
                <UserRound class="size-8 m-auto text-muted-foreground" />
              </div>
            {/if}
          </Avatar.Root>

          <div class="absolute inset-0 bg-background opacity-25"></div>
        </div>

        {#if !isEditing}
          <div
            in:slide={{ duration: 200 }}
            out:slide={{ duration: 200, delay: 200 }}
          >
            <div
              in:fade={{ duration: 200, delay: 300 }}
              out:fade={{ duration: 200 }}
            >
              <div class="max-h-16 min-h-12 px-4 mt-12">
                <div class="flex">
                  <div class="w-full font-bold text-lg">
                    {#if emp}
                      {formatFullName(
                        {
                          lastName: emp.lastname,
                          firstName: emp.firstname,
                          middleName: emp.middlename,
                          nameExtension: emp.extension,
                        },
                        { order: "lastname" }
                      )}
                    {/if}
                  </div>
                </div>

                {#if positionTitle}
                  <div class="text-muted-foreground leading-4 text-sm pb-2">
                    {positionTitle}
                  </div>
                {/if}
              </div>

              <div class="px-4 pt-1">
                {#if emp}
                  <TblCellStatus employee_pk={emp.employee_pk} />
                  <TblCellEmpType employee_pk={emp.employee_pk} noDot />
                {/if}
              </div>
            </div>
          </div>
        {/if}

        <div class="h-full flex flex-col px-4 pt-4 pb-3">
          {#if !isEditing}
            <div
              in:slide={{ duration: 200 }}
              out:slide={{ duration: 200, delay: 200 }}
            >
              <div
                class="grid grid-cols-[130px_1fr] gap-2 pb-4"
                in:fade={{ duration: 200, delay: 300 }}
                out:fade={{ duration: 200 }}
              >
                <div>
                  <div class="text-sm font-semibold text-muted-foreground">
                    Sex
                  </div>
                  <div class="font-semibold">
                    {emp ? (emp.sex === 2 ? "Female" : "Male") : ""}
                  </div>
                </div>

                <div>
                  <div class="text-sm font-semibold text-muted-foreground">
                    Birthday
                  </div>
                  <div class="font-semibold">
                    {emp ? formatDate(emp.birthday) : ""}
                  </div>
                </div>

                <div>
                  <div class="text-sm font-semibold text-muted-foreground">
                    Contact Number
                  </div>
                  <div class="font-semibold">
                    {#if emp && emp.phone_num}
                      <span>{formatPhoneNumber(emp.phone_num)}</span>
                    {:else}
                      {@render noData()}
                    {/if}
                  </div>
                </div>

                <div>
                  <div class="text-sm font-semibold text-muted-foreground">
                    Email Address
                  </div>
                  <div class="font-semibold">
                    {#if emp && emp.email}
                      <span>{emp.email}</span>
                    {:else}
                      {@render noData()}
                    {/if}
                  </div>
                </div>

                <div class="col-span-2">
                  <div class="text-sm font-semibold text-muted-foreground">
                    Tax Identification Number &lpar;TIN&rpar;
                  </div>
                  <div class="font-semibold">
                    {#if emp && emp.tin_id}
                      <span>{emp.tin_id}</span>
                    {:else}
                      {@render noData()}
                    {/if}
                  </div>
                </div>

                <div class="col-span-2">
                  <div class="text-sm font-semibold text-muted-foreground">
                    Address
                  </div>
                  <div class="font-semibold">
                    {#if emp && emp.address}
                      <span>{emp.address}</span>
                    {:else}
                      {@render noData()}
                    {/if}
                  </div>
                </div>

                <Button
                  variant="ghost"
                  size="sm"
                  class="col-start-2 place-self-end text-muted-foreground"
                  onclick={() => {
                    isEditing = true;
                  }}
                >
                  <Pencil class="size-3" />
                  Edit
                </Button>
              </div>
            </div>
          {/if}

          {#if isEditing}
            <div
              in:slide={{ duration: 200, delay: 300 }}
              out:slide={{ duration: 200, delay: 100 }}
            >
              <div
                in:fade={{ duration: 200 }}
                out:fade={{ duration: 200 }}
                class="pt-10"
              >
                <AlterEmployee
                  afterUpdate={(employee) => {
                    emp = { ...employee, profile: emp?.profile || null };
                    isEditing = false;
                  }}
                >
                  {#snippet footer()}
                    <div class="flex gap-2 justify-end">
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onclick={() => {
                          isEditing = false;
                        }}>Cancel</Button
                      >
                      <Button type="submit" size="sm">Update Changes</Button>
                    </div>
                  {/snippet}
                </AlterEmployee>
              </div>
            </div>
          {/if}

          {#if !isEditing}
            <div
              in:fade={{ duration: 200, delay: 300 }}
              out:fade={{ duration: 200 }}
              class="relative mt-auto overflow-hidden rounded-lg border"
            >
              <div class="card relative rounded-lg p-4">
                <div
                  data-has-position={positionTitle ? "" : null}
                  class="absolute -right-3 -top-20 -z-10 size-[120px] scale-150 bg-red-800/40 data-[has-position]:bg-yellow-600/40 blur-2xl"
                ></div>

                <div class="absolute right-3 top-2 opacity-10">
                  {#if positionTitle}
                    <CircleAlert class="size-20" />
                  {:else}
                    <TriangleAlert class="size-20" />
                  {/if}
                </div>

                <div class="card-content">
                  <h3 class="text-md mb-2 font-bold">
                    {#if positionTitle}
                      Can't delete employee
                    {:else}
                      Delete Employee
                    {/if}
                  </h3>
                  <p class="text-sm">
                    {#if positionTitle}
                      You must unlink this employee from their assigned position
                      before deletion. The system prevents deleting employees
                      who are still linked to a position. Please remove the
                      position assignment first to proceed.
                    {:else}
                      Once you delete this employee, all associated records will
                      be permanently removed from the system. This action cannot
                      be undone. Please proceed with caution.
                    {/if}
                  </p>

                  <SheetTrigger
                    class={buttonVariants({
                      variant: "secondary",
                      class: "mt-4  w-full text-red-600",
                    })}
                    onclick={() => {
                      dialogOpen = true;
                    }}
                    disabled={isDeleting || !!positionTitle}
                  >
                    {#if isDeleting}
                      Deleting...
                    {:else}
                      Continue
                    {/if}
                  </SheetTrigger>
                </div>
              </div>
            </div>
          {/if}
        </div>
      </div></ScrollArea
    >
  </Sheet.Content>
</Sheet.Root>

<AlertDialog.Root bind:open={dialogOpen}>
  <AlertDialog.Content>
    <AlertDialog.Header>
      <AlertDialog.Title>Delete Employee</AlertDialog.Title>
      <AlertDialog.Description>
        This will permanently remove the employee and all related records from
        the system. This action cannot be undone.
      </AlertDialog.Description>
    </AlertDialog.Header>
    <AlertDialog.Footer>
      <AlertDialog.Cancel
        class={buttonVariants({
          variant: "secondary",
        })}>Cancel</AlertDialog.Cancel
      >
      <AlertDialog.Action
        class={buttonVariants({
          variant: "destructive",
        })}
        onclick={deleteEmployee}
        >Delete
      </AlertDialog.Action>
    </AlertDialog.Footer>
  </AlertDialog.Content>
</AlertDialog.Root>

<AlterProfile
  afterSave={(src) => {
    if (!emp) return;
    emp.profile = src || null;
  }}
/>

<MyDialog
  class="sm:max-w-[425px] p-0 border-0"
  showCloseButton={false}
  bind:open={context.imageToPreviewDialog}
  onOpenChangeComplete={(open) => {
    if (!open) {
      context.imageToPreview = null;
    }
  }}
>
  <button
    type="button"
    class="w-full h-auto rounded-lg p-0 border-none outline-0 bg-transparent select-none"
    onclick={() => (context.imageToPreviewDialog = false)}
  >
    <img
      src={context.imageToPreview}
      alt="employee-profile"
      class="w-full h-auto rounded-lg border"
    />
  </button>
</MyDialog>

{#snippet noData()}
  <span class="text-yellow-700 text-sm">N/A</span>
{/snippet}

<style>
  .card-content {
    position: relative;
    z-index: 1;
  }

  .card:before {
    content: "";
    background-color: transparent;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 600'%3E%3Cfilter id='a'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23a)'/%3E%3C/svg%3E");
    background-repeat: repeat;
    background-size: 882px;
    opacity: 0.08;
    top: 0;
    left: 0;
    position: absolute;
    width: 100%;
    height: 100%;
  }
</style>

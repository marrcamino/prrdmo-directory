<script lang="ts">
  import * as Alert from "$lib/components/ui/alert/index.js";
  import { Button, buttonVariants } from "$lib/components/ui/button/index.js";
  import * as Command from "$lib/components/ui/command/index.js";
  import * as Dialog from "$lib/components/ui/dialog/index.js";
  import MyDialog from "$lib/components/ui/dialog/my-dialog.svelte";
  import { Input } from "$lib/components/ui/input/index.js";
  import { Label } from "$lib/components/ui/label/index.js";
  import * as Popover from "$lib/components/ui/popover/index.js";
  import { Textarea } from "$lib/components/ui/textarea/index.js";
  import { cn } from "$lib/utils.js";
  import {
    CheckIcon,
    ChevronsUpDownIcon,
    CircleAlert,
  } from "@lucide/svelte/icons";
  import { tick, untrack } from "svelte";
  import { circInOut } from "svelte/easing";
  import { fade, slide } from "svelte/transition";
  import { getPositionDivisionContext } from "../contex.svelte";
  import { toast } from "svelte-sonner";
  import { POSITION_TYPE_MAP, type PositionKey } from "$lib/ts/constant";
  import * as Select from "$lib/components/ui/select/index.js";
  import { Loader } from "@lucide/svelte";

  type FormSubmit = SubmitEvent & {
    currentTarget: EventTarget & HTMLFormElement;
  };
  const context = getPositionDivisionContext();

  let open = $state(false);
  let divisionValue = $state("");
  let positionTypeValue = $state("");
  let positionNumValue = $state("");
  let positionTitleValue = $state("");
  let positionAliasValue = $state("");

  let triggerRef = $state<HTMLButtonElement>(null!);
  let isSaving = $state(false);
  let hasDuplicate = $state(false);
  let positionNumHasSpace = $state(false);

  let noListOfDivision = $derived(!context.divisions.length);

  const selectedValue = $derived(
    context.divisions.find((d) => String(d.division_pk) === divisionValue)
      ?.division_title
  );

  const statusMap = Object.entries(POSITION_TYPE_MAP).map(([value, label]) => ({
    value,
    label,
  }));

  const triggerContent = $derived(
    statusMap.find((f) => f.value === positionTypeValue)?.label ??
      "Select Type..."
  );

  function resetValues() {
    divisionValue = "";
    positionTypeValue = "";
    positionNumValue = "";
    positionTitleValue = "";
    positionAliasValue = "";
    context.positionToAlter = null;

    hasDuplicate = false;
    positionNumHasSpace = false;
  }

  // We want to refocus the trigger button when the user selects
  // an item from the list so users can continue navigating the
  // rest of the form with the keyboard.
  function closeAndFocusTrigger() {
    open = false;
    tick().then(() => {
      triggerRef.focus();
    });
  }

  // simple debounce helper
  function debounce<T extends (...args: any[]) => void>(fn: T, delay = 400) {
    let timer: ReturnType<typeof setTimeout>;
    return (...args: Parameters<T>) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
  }

  // actual duplicate checker
  function updateDuplicate(value: string) {
    // When updating, exclude the current position from uniqueness checks
    const _origPositions = $state.snapshot(
      context.positionToAlter
        ? context.origPositions.filter(
            (p) => p.position_pk !== context.positionToAlter
          )
        : context.origPositions
    );

    positionNumHasSpace = value.trim().includes(" ");

    if (_origPositions.length === 0) {
      hasDuplicate = false;
      return;
    }

    const isDup = _origPositions.some(
      (pos) =>
        pos.position_num.trim().toLowerCase() === value.trim().toLowerCase()
    );

    hasDuplicate = isDup;
  }

  // debounced version for input
  const debounceCheckDuplicate = debounce(updateDuplicate, 250);

  async function onsubmit(e: FormSubmit) {
    e.preventDefault();
    if (!context.positionToAlter) {
      await saveNewPosition(e);
      return;
    }

    await updatePosition();
  }

  async function saveNewPosition(e: FormSubmit) {
    const formData = new FormData(e.currentTarget);

    try {
      isSaving = true;

      const response = await fetch(`${BASE_URL}/api/position`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        toast.error("Failed to add position");
        return;
      }

      const newId = (await response.json()).id as number;

      context.addPosition({
        position_pk: newId,
        division_fk: Number(divisionValue) as number,
        employee_fk: null,
        position_type: Number(positionTypeValue) as any,
        position_num: positionNumValue as string,
        position_title: positionTitleValue as string,
        position_alias: positionAliasValue || null,
      });

      toast.success("Position added successfully");

      context.positionDialog = false;
      divisionValue = "";
    } finally {
      isSaving = false;
    }
  }

  async function updatePosition() {
    if (!context.positionToAlter) return;
    isSaving = true;
    const positionToUpdate = {
      division_fk: Number(divisionValue),
      position_type: Number(positionTypeValue) as PositionKey,
      position_title: positionTitleValue,
      position_alias: positionAliasValue,
      position_num: positionNumValue,
    };

    const response = await fetch(
      `${BASE_URL}/api/position/${context.positionToAlter}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(positionToUpdate),
      }
    );

    if (!response.ok) {
      const err = await response.json();
      toast.error(err.message || "Failed to update position");
      return;
    }

    toast.success("Changes saved");
    isSaving = false;
    context.updatePosition(context.positionToAlter, positionToUpdate);
    context.positionDialog = false;
  }

  $effect(() => {
    if (context.positionDialog && context.positionToAlter) {
      untrack(() => {
        const position = $state.snapshot(
          context.positions.find(
            (p) => p.position_pk === context.positionToAlter
          )
        );

        if (!position) return;

        divisionValue = position.division_fk.toString();
        positionTypeValue = position.position_type.toString();
        positionNumValue = position.position_num;
        positionTitleValue = position.position_title;
        positionAliasValue = position.position_alias || "";
      });
    }
  });
</script>

<MyDialog
  bind:open={context.positionDialog}
  class="w-min"
  onOpenChangeComplete={(open) => {
    if (!open) resetValues();
  }}
>
  <Dialog.Header>
    <Dialog.Title>
      {#if context.positionToAlter}
        Edit Position
      {:else}
        Add New Position
      {/if}
    </Dialog.Title>
    <Dialog.Description>
      All marked with asterisk are required
    </Dialog.Description>
  </Dialog.Header>

  <form class="w-[450px] flex flex-col gap-4" {onsubmit} autocomplete="off">
    <!-- Division -->
    <div>
      <div class="leading-6 text-sm font-medium">
        Division<span class="text-red-600">&#42;</span>
      </div>
      <Popover.Root bind:open>
        <Popover.Trigger bind:ref={triggerRef}>
          {#snippet child({ props })}
            <Button
              data-has-data={divisionValue ? "" : undefined}
              {...props}
              variant="outline"
              class="w-[450px] relative justify-between data-[has-data]:text-foreground text-muted-foreground"
              role="combobox"
              aria-expanded={open}
              disabled={noListOfDivision || isSaving}
            >
              {selectedValue || "Select division..."}
              <ChevronsUpDownIcon class="ml-2 size-4 shrink-0 opacity-50" />

              <input
                required
                value={divisionValue}
                name="division_fk"
                aria-hidden="true"
                tabindex="-1"
                style="position: absolute; width: 1px; height: 1px; padding: 0px; margin: -1px; overflow: hidden; clip: rect(0px, 0px, 0px, 0px); white-space: nowrap; border-width: 0px; transform: translateX(-100%);"
              />
            </Button>
          {/snippet}
        </Popover.Trigger>
        <Popover.Content class="p-0 w-[450px] ">
          <Command.Root>
            <Command.Input placeholder="Search division..." />
            <Command.List>
              <Command.Empty>No division found.</Command.Empty>
              <Command.Group>
                {#each context.divisions as { division_pk, division_title } (division_pk)}
                  <Command.Item
                    value={String(division_pk)}
                    onSelect={() => {
                      divisionValue = String(division_pk);
                      closeAndFocusTrigger();
                    }}
                  >
                    <CheckIcon
                      class={cn(
                        "mr-2 size-4",
                        divisionValue !== String(division_pk) &&
                          "text-transparent"
                      )}
                    />
                    {division_title}
                  </Command.Item>
                {/each}
              </Command.Group>
            </Command.List>
          </Command.Root>
        </Popover.Content>
      </Popover.Root>

      {#if noListOfDivision}
        <div out:slide={{ duration: 200, delay: 100, easing: circInOut }}>
          <div class="pt-2" out:fade={{ duration: 200 }}>
            <Alert.Root>
              <CircleAlert />
              <Alert.Title>Division Required</Alert.Title>
              <Alert.Description class="block">
                You need to <button
                  type="button"
                  title="add division"
                  class="inline p-0 m-0 bg-transparent underline hover:text-foreground border-0 cursor-pointer focus:outline-none"
                  onclick={context.openDivisionDialogFromPosition}
                >
                  add
                </button> at least one division before creating a position.
              </Alert.Description>
            </Alert.Root>
          </div>
        </div>
      {/if}
    </div>

    <div>
      <div class="leading-6 text-sm font-medium">
        Position Type<span class="text-red-600">&#42;</span>
      </div>
      <Select.Root
        type="single"
        bind:value={positionTypeValue}
        required
        name="position_type"
      >
        <Select.Trigger
          data-has-data={divisionValue ? "" : undefined}
          class="relative w-full font-medium data-[has-data]:text-foreground text-muted-foreground"
          title={triggerContent}
        >
          <span class="truncate">{triggerContent}</span>
        </Select.Trigger>
        <Select.Content>
          <Select.Group>
            <Select.Label>Position Type</Select.Label>
            {#each statusMap as status (status.value)}
              <Select.Item value={status.value} label={status.label}>
                {status.label}
              </Select.Item>
            {/each}
          </Select.Group>
        </Select.Content>
      </Select.Root>
    </div>

    <!-- Position Number -->
    <div>
      <Label for="position-num" class="leading-6 gap-0">
        Position Number<span class="text-red-600">&#42;</span>
      </Label>
      <Input
        bind:value={positionNumValue}
        aria-invalid={hasDuplicate || positionNumHasSpace}
        autoTrim={false}
        required
        id="position-num"
        name="position_num"
        placeholder="e.g., PDRRM-001"
        class="w-[450px]"
        disabled={isSaving || divisionValue === ""}
        oninput={(e) => {
          hasDuplicate = false;
          debounceCheckDuplicate((e.target as HTMLInputElement).value);
        }}
        onfocusout={(e) => {
          e.currentTarget.value = e.currentTarget.value.trim();
        }}
      />

      {#if positionNumHasSpace}
        <div
          in:slide={{ duration: 200, easing: circInOut }}
          out:slide={{ duration: 200, delay: 100, easing: circInOut }}
        >
          <div
            class="pt-2"
            in:fade={{ duration: 200, delay: 100 }}
            out:fade={{ duration: 200 }}
          >
            <Alert.Root variant="destructive">
              <CircleAlert />
              <Alert.Title>Invalid Position Number</Alert.Title>
              <Alert.Description class="block">
                Position number cannot contain spaces. Please enter a valid one.
              </Alert.Description>
            </Alert.Root>
          </div>
        </div>
      {/if}

      {#if hasDuplicate}
        <div
          in:slide={{ duration: 200, easing: circInOut }}
          out:slide={{ duration: 200, delay: 100, easing: circInOut }}
        >
          <div
            class="pt-2"
            in:fade={{ duration: 200, delay: 100 }}
            out:fade={{ duration: 200 }}
          >
            <Alert.Root variant="destructive">
              <CircleAlert />
              <Alert.Title>Duplicate Position Number</Alert.Title>
              <Alert.Description class="block">
                This position number already exists. Please enter a unique one.
              </Alert.Description>
            </Alert.Root>
          </div>
        </div>
      {/if}
    </div>

    <!-- Position Title -->
    <div>
      <Label for="position-title" class="leading-6 gap-0"
        >Position Title<span class="text-red-600">&#42;</span>
      </Label>
      <Textarea
        class="w-[450px]"
        autoTrim
        required
        autoHeight
        id="position-title"
        name="position_title"
        bind:value={positionTitleValue}
        disabled={isSaving || divisionValue === ""}
        placeholder="e.g., Local Disaster Risk Reduction Management Officer"
      />
    </div>

    <div>
      <Label for="position-alias" class="leading-6 gap-0">Position Alias</Label>
      <Input
        class="w-full"
        autoTrim={false}
        id="position-alias"
        name="position_alias"
        placeholder="e.g., Office Head"
        bind:value={positionAliasValue}
        disabled={isSaving || divisionValue === ""}
      />
    </div>

    <Dialog.Footer>
      <Dialog.Close
        disabled={isSaving}
        class={buttonVariants({ variant: "secondary" })}
        type="button"
      >
        Cancel
      </Dialog.Close>
      <Button
        type="submit"
        disabled={isSaving ||
          noListOfDivision ||
          hasDuplicate ||
          positionNumHasSpace}
      >
        {#if isSaving}
          <Loader class="animate-spin" />
        {/if}
        {#if context.positionToAlter}
          Update Changes
        {:else}
          Add Position
        {/if}
      </Button>
    </Dialog.Footer>
  </form>
</MyDialog>

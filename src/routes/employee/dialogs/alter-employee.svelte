<script lang="ts">
  import { getGlobalContext } from "$lib/app.context.svelte";
  import { SEX_TYPE_MAP, type SexKey } from "$lib/ts/constant";
  import { Button, buttonVariants } from "$lib/components/ui/button/index.js";
  import { Calendar } from "$lib/components/ui/calendar/index.js";
  import * as Dialog from "$lib/components/ui/dialog/index.js";
  import MyDialog from "$lib/components/ui/dialog/my-dialog.svelte";
  import { Input } from "$lib/components/ui/input/index.js";
  import { Label } from "$lib/components/ui/label/index.js";
  import * as Popover from "$lib/components/ui/popover/index.js";
  import * as Select from "$lib/components/ui/select/index.js";
  import { Textarea } from "$lib/components/ui/textarea/index.js";
  import { cn, formatPhone } from "$lib/utils.js";
  import { getPositionDivisionContext } from "$routes/positions/contex.svelte";
  import {
    CalendarDate,
    DateFormatter,
    getLocalTimeZone,
    type DateValue,
  } from "@internationalized/date";
  import { Mars, Plus, Venus, type Component } from "@lucide/svelte";
  import CalendarIcon from "@lucide/svelte/icons/calendar";
  import { tick, untrack, type Snippet } from "svelte";
  import { toast } from "svelte-sonner";
  import AlterProfileSection, {
    getCroppedImageFromPixels,
    setProfileContext,
  } from "../alter-profile-section.svelte";
  import { getEmployeeContext } from "../context.svelte";
  import * as Alert from "$lib/components/ui/alert/index.js";
  import AlertCircleIcon from "@lucide/svelte/icons/alert-circle";
  import { fade, slide } from "svelte/transition";
  import { SEX_TYPE_COLOR } from "$lib/ts/colors.const";
  import { Loader } from "@lucide/svelte";

  interface Props {
    footer?: Snippet<[]>;
    afterUpdate?: (employee: Employee) => void;
  }

  let { footer, afterUpdate }: Props = $props();

  type SexValue = {
    value: SexKey;
    label: (typeof SEX_TYPE_MAP)[keyof typeof SEX_TYPE_MAP];
    icon: typeof Component;
  };

  const sexValues: SexValue[] = [
    { value: 1, label: SEX_TYPE_MAP[1], icon: Venus },
    { value: 2, label: SEX_TYPE_MAP[2], icon: Mars },
  ];

  const profileContext = setProfileContext();
  const employeeContext = getEmployeeContext();
  const globalContext = getGlobalContext();
  const positionContext = getPositionDivisionContext();

  let isSaving = $state(false);

  /** Date of Birth Open State*/
  let dbState = $state(false);
  let contentRef = $state<HTMLElement | null>(null);

  // BIND VALUES
  let lname = $state("");
  let fname = $state("");
  let mname = $state("");
  let extension = $state("");
  let sexValue = $state("");
  let dateOfBirth = $state<DateValue | undefined>();

  let contactNum = $state("");
  let emailAdd = $state("");
  let tinId = $state("");
  let address = $state("");

  let hasDuplicateEmployee = $derived.by(() => {
    if (lname.trim() && fname.trim()) {
      return employeeContext.checkDuplicateEmployee(
        lname,
        fname,
        mname,
        extension
      );
    }
    return false;
  });

  const df = new DateFormatter("en-US", {
    dateStyle: "long",
  });

  const triggerContent = $derived(
    sexValues.find((f) => String(f.value) === sexValue)?.label ?? "Select a sex"
  );

  async function formOnSubmit(e: SubmitEvent) {
    e.preventDefault(); // stop normal form submit

    const form = e.target as HTMLFormElement;

    // Validate form
    if (!form.reportValidity()) return;

    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries()) as Record<
      string,
      string
    >;

    const data: Omit<Employee, "employee_pk"> = {
      firstname: fname.trim(),
      lastname: lname.trim(),
      middlename: mname?.trim() || null,
      extension: extension?.trim() || null,
      sex: parseInt(payload.sex) as 1 | 2,
      birthday: payload.birthday,
      email: payload.email?.trim() || null,
      tin_id: payload.tin_id?.trim() || null,
      phone_num: contactNum.replaceAll(" ", "")
        ? parseInt(contactNum.replaceAll(" ", ""))
        : null,
      address: address.trim(),
      profile: null,
    };

    if (!employeeContext.idToAlter) {
      await saveNewEmployee(data);
      return;
    }

    await updateEmployee(data);
  }

  async function saveNewEmployee(employee: Omit<Employee, "employee_pk">) {
    try {
      isSaving = true;

      const formData = new FormData();
      formData.append("firstname", employee.firstname);
      formData.append("lastname", employee.lastname);
      formData.append("middlename", employee.middlename || "");
      formData.append("extension", employee.extension || "");
      formData.append("sex", employee.sex.toString());
      formData.append("birthday", employee.birthday);
      formData.append("address", employee.address || "");
      formData.append("email", employee.email || "");
      formData.append("tin_id", employee.tin_id || "");
      formData.append("phone_num", employee.phone_num?.toString() || "");

      if (profileContext.file && profileContext.cropPixels) {
        // Crop the image before sending
        const blob = await getCroppedImageFromPixels(
          profileContext.image,
          profileContext.cropPixels
        );
        formData.append("profile", blob, `profile_${Date.now()}.png`);
      }

      const res = await fetch(`${BASE_URL}/api/employee`, {
        method: "POST",
        body: formData, // using multipart/form-data
      });

      if (res.ok) {
        const { id, profile } = (await res.json()) as {
          id: number;
          profile: string | null;
        };
        const newEmployee = { employee_pk: id, ...employee };

        if (profileContext.file && profileContext.cropPixels) {
          newEmployee.profile = profile;
        }

        employeeContext.add(newEmployee);
        toast.success("New employee successfully added.");
        await tick();
        globalContext.employmentStatus = "inactive";
        employeeContext.setEmployeeStatus(
          globalContext.employmentStatus,
          $state.snapshot(positionContext.origPositions)
        );
        employeeContext.alterDialog = false;
        profileContext.resetValues();
        await tick();
        resetValues();
        return;
      }

      toast.error("An error occurred while adding the new employee.");
    } catch (err) {
      toast.error("An error occurred while adding the new employee.");
      console.error("Error:", err);
    } finally {
      isSaving = false;
    }
  }

  async function updateEmployee(employee: Omit<Employee, "employee_pk">) {
    if (!employeeContext.idToAlter) return;

    try {
      isSaving = true;

      const res = await fetch(
        `${BASE_URL}/api/employee/${employeeContext.idToAlter}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(employee),
        }
      );

      if (!res.ok) {
        toast.error("Failed to update employee");
        console.error(await res.json());
        return;
      }

      toast.success("Changes saved");

      const updatedEmployeeData = {
        employee_pk: employeeContext.idToAlter,
        ...employee,
      };

      employeeContext.updateEmployee(updatedEmployeeData);
      afterUpdate?.(updatedEmployeeData);

      employeeContext.alterDialog = false;
      await tick();

      if (!footer) resetValues();
    } finally {
      isSaving = false;
    }
  }

  function afterOpen() {
    if (!employeeContext.idToAlter) return;

    const emp = employeeContext.getEmployee();
    if (!emp) return;

    lname = emp.lastname;
    fname = emp.firstname;
    mname = emp.middlename ?? "";
    extension = emp.extension ?? "";
    sexValue = emp.sex.toString();
    contactNum = emp.phone_num ? `0${emp.phone_num}` : "";
    emailAdd = emp.email ?? "";
    tinId = emp.tin_id ?? "";
    address = emp.address ?? "";

    // FOR BIRTHDAY
    const [year, month, day] = emp.birthday.split("-");
    dateOfBirth = new CalendarDate(Number(year), Number(month), Number(day));
  }

  function resetValues() {
    lname = "";
    fname = "";
    mname = "";
    extension = "";
    sexValue = "";
    dateOfBirth = undefined;
    contactNum = "";
    emailAdd = "";
    tinId = "";
    address = "";
  }

  function isBasicInfoHasValue() {
    return (
      !!lname.trim() ||
      !!fname.trim() ||
      !!mname.trim() ||
      !!extension.trim() ||
      !!sexValue ||
      !!dateOfBirth ||
      !!contactNum.trim() ||
      !!emailAdd.trim() ||
      !!tinId.trim() ||
      !!address.trim()
    );
  }

  const formatPhoneNumber = (event: Event) => {
    const input = event.target as HTMLInputElement;
    const start = input.selectionStart ?? 0;

    const beforeLength = input.value.length;

    const formatted = formatPhone(input.value);
    input.value = formatted;

    // Set aria-invalid if doesn't start with "09"
    if (
      formatted.replace(/\s/g, "").length > 1 &&
      !formatted.startsWith("09")
    ) {
      input.setAttribute("aria-invalid", "true");
    } else {
      input.removeAttribute("aria-invalid");
    }

    // Restore caret
    const afterLength = formatted.length;
    const diff = afterLength - beforeLength;
    const newPos = Math.max(0, start + diff);
    input.setSelectionRange(newPos, newPos);
  };

  // IF USED AS DIALOG
  $effect(() => {
    if (!footer && employeeContext.alterDialog) {
      const state = $state.snapshot(employeeContext.alterDialog);
      untrack(() => {
        if (state) {
          resetValues();
          return;
        }

        employeeContext.idToAlter = null;
        resetValues();
      });
    }
  });

  // IF USED AS CONTENT
  $effect(() => {
    if (footer && employeeContext.infoSheet) {
      untrack(() => afterOpen());
    }
  });
</script>

{#if !footer}
  <MyDialog
    class="sm:max-w-[520px]"
    bind:open={employeeContext.alterDialog}
    onEscapeKeydown={(e) => {
      if (isSaving || isBasicInfoHasValue()) e.preventDefault();
    }}
    onInteractOutside={(e) => {
      if (isSaving || isBasicInfoHasValue()) e.preventDefault();
    }}
  >
    {#snippet dialogTrigger()}
      <Plus />
      <span>New Employee</span>
    {/snippet}

    {@render content()}
  </MyDialog>
{:else}
  {@render content()}
{/if}

{#snippet content()}
  <form class="space-y-2" onsubmit={formOnSubmit}>
    {#if !footer}
      <Dialog.Header>
        <Dialog.Title>Add New Employee</Dialog.Title>
        <Dialog.Description>
          All marked with asterisk are required
        </Dialog.Description>
      </Dialog.Header>
    {/if}
    <div class="space-y-2">
      <div>
        <Label for="lastname" class="leading-6 gap-0">
          Last Name {@render asterisk()}
        </Label>
        <Input
          required
          id="lastname"
          name="lastname"
          autocomplete="off"
          bind:value={lname}
          placeholder="Dela Cruz"
        />
      </div>

      <div>
        <Label for="firstname" class="leading-6 gap-0">
          First Name {@render asterisk()}
        </Label>
        <Input
          required
          id="firstname"
          name="firstname"
          autocomplete="off"
          bind:value={fname}
          placeholder="Juan"
        />
      </div>

      <div>
        <div
          data-as-footer={footer ? "" : null}
          class="flex gap-2 w-full data-[as-footer]:flex-col"
        >
          <div class="grow">
            <Label for="middlename" class="leading-6">Middle Name</Label>
            <Input
              id="middlename"
              name="middlename"
              autocomplete="off"
              bind:value={mname}
              placeholder="Alonzo"
            />
          </div>

          <div class="grow">
            <Label for="extension" class="leading-6">Extension</Label>
            <Input
              id="extension"
              name="extension"
              autocomplete="off"
              bind:value={extension}
              placeholder="Jr"
            />
          </div>
        </div>

        <div>
          {#if !footer && hasDuplicateEmployee}
            <div transition:slide={{ duration: 200 }}>
              <div transition:fade={{ delay: 250 }} class="pt-4 pb-4">
                <Alert.Root variant="destructive">
                  <AlertCircleIcon />
                  <Alert.Title>Oops! This Employee Already Exists</Alert.Title>
                  <Alert.Description>
                    <div>
                      Someone with the same details is already registered.
                      Please review the records before adding new ones.
                    </div>
                  </Alert.Description>
                </Alert.Root>
              </div>
            </div>
          {/if}
        </div>
      </div>

      <div
        data-as-footer={footer ? "" : null}
        class="flex data-[as-footer]:flex-col gap-2"
      >
        <div>
          <Label for="sexTrigger" class="leading-6 gap-0">
            Sex {@render asterisk()}
          </Label>
          <Select.Root type="single" name="sex" bind:value={sexValue} required>
            <Select.Trigger
              data-as-footer={footer ? "" : null}
              class="w-[150px] data-[as-footer]:w-full"
              id="sexTrigger"
            >
              {#if sexValue}
                {@const key = parseInt(sexValue) as SexKey}
                {@const Icon = sexValues[key - 1].icon}
                <Icon class={cn(SEX_TYPE_COLOR[key])} />
              {/if}

              <span class="w-full text-left">{triggerContent}</span>
            </Select.Trigger>
            <Select.Content>
              <Select.Group>
                <Select.Label>Sex</Select.Label>
                {#each sexValues as sex (sex.value)}
                  <Select.Item value={String(sex.value)} label={sex.label}>
                    <sex.icon class={cn(SEX_TYPE_COLOR[sex.value])} />
                    <span>{sex.label}</span>
                  </Select.Item>
                {/each}
              </Select.Group>
            </Select.Content>
          </Select.Root>
        </div>

        <div class="w-full">
          <Label for="bdTrigger" class="leading-6 gap-0"
            >Birthdate {@render asterisk()}</Label
          >
          <Popover.Root bind:open={dbState}>
            <Popover.Trigger
              class={cn(
                buttonVariants({
                  variant: "outline",
                  class: "w-full relative justify-start text-left font-normal",
                }),
                !dateOfBirth && "text-muted-foreground"
              )}
              id="bdTrigger"
            >
              <CalendarIcon />
              {dateOfBirth
                ? df.format(dateOfBirth.toDate(getLocalTimeZone()))
                : "Pick a date"}

              <input
                type="text"
                required
                aria-hidden="true"
                tabindex="-1"
                name="birthday"
                style="position: absolute; left: 12%; bottom: 0px; width: 1px; height: 1px; padding: 0px; margin: -1px; overflow: hidden; clip: rect(0px, 0px, 0px, 0px); white-space: nowrap; border-width: 0px; transform: translateX(-100%);"
                value={dateOfBirth ? dateOfBirth.toString() : ""}
              />
            </Popover.Trigger>
            <Popover.Content bind:ref={contentRef} class="w-auto p-0">
              <Calendar
                id="dfgdfg"
                type="single"
                bind:value={dateOfBirth}
                preventDeselect
                captionLayout="dropdown"
                onValueChange={() => {
                  if (dateOfBirth) dbState = false;
                }}
              />
            </Popover.Content>
          </Popover.Root>
        </div>
      </div>

      <div class="flex">
        <div class="w-full">
          <Label for="phone_num" class="leading-6">Contact Number</Label>
          <Input
            type="text"
            id="phone_num"
            name="phone_num"
            autocomplete="off"
            placeholder="0912 345 7890"
            maxlength={13}
            bind:value={contactNum}
            oninput={formatPhoneNumber}
          />
        </div>
      </div>

      <div>
        <Label for="email" class="leading-6">Email Address</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autocomplete="off"
          bind:value={emailAdd}
          placeholder="juandelacruz@gmail.com"
        />
      </div>
      <div>
        <Label for="tinid" class="leading-6"
          >Tax Identification Number &lpar;TIN&rpar;</Label
        >
        <Input
          id="tinid"
          name="tin_id"
          autocomplete="off"
          bind:value={tinId}
          placeholder="123-456-789-0000"
          oninput={() => (tinId = tinId.replace(/\s+/g, ""))}
        />
      </div>

      <div class="pb-2">
        <Label for="address" class="leading-6">Address</Label>
        <Textarea
          id="address"
          name="address"
          autocomplete="off"
          autoTrim
          autoHeight
          bind:value={address}
          placeholder="P-4 Santa Cruz, San Jose, PDI"
        />
      </div>

      {#if !footer}
        <AlterProfileSection />
      {/if}
    </div>
    {#if footer}
      {@render footer()}
    {:else}
      <Dialog.Footer>
        <Dialog.Close
          disabled={isSaving}
          class={buttonVariants({ variant: "secondary" })}
          type="button"
        >
          Cancel
        </Dialog.Close>
        <Button type="submit" disabled={isSaving || hasDuplicateEmployee}>
          {#if isSaving}
            <Loader class="animate-spin" />
          {/if}
          Add Employee
        </Button>
      </Dialog.Footer>
    {/if}
  </form>
{/snippet}

{#snippet asterisk()}
  <span class="text-red-600">&#42;</span>
{/snippet}

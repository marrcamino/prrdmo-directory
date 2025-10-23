<script lang="ts">
  import { Button, buttonVariants } from "$lib/components/ui/button/index.js";
  import * as Dialog from "$lib/components/ui/dialog/index.js";
  import MyDialog from "$lib/components/ui/dialog/my-dialog.svelte";
  import { Label } from "$lib/components/ui/label/index.js";
  import { Textarea } from "$lib/components/ui/textarea/index.js";
  import { toast } from "svelte-sonner";
  import { getPositionDivisionContext } from "../contex.svelte";
  import { untrack } from "svelte";

  type FormSubmit = SubmitEvent & {
    currentTarget: EventTarget & HTMLFormElement;
  };
  const context = getPositionDivisionContext();
  let isSaving = $state(false);
  let titleValue = $state("");

  async function saveNewDivision(e: FormSubmit) {
    e.preventDefault();

    try {
      isSaving = true;
      const formData = new FormData(e.currentTarget);
      formData.append(
        "division_order",
        (context.origDivision.length + 1).toString()
      );

      const response = await fetch(`${BASE_URL}/api/division`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        toast.error("Failed to add division");
        return;
      }

      const newId = (await response.json()).id;

      context.addDivision({
        division_pk: newId,
        division_order: context.origDivision.length + 1,
        division_title: formData.get("division_title") as string,
      });

      toast.success("Division added successfully");
      context.divisionDialog = false;
      if (context.openFromPosition) context.positionDialog = true;
      (e.target as HTMLFormElement).reset();
    } finally {
      isSaving = false;
    }
  }

  async function editDivision(e: FormSubmit) {
    e.preventDefault();

    if (!context.divisionToAlter) {
      toast.error("System error", {
        description: "Please contact system developer",
      });
      return;
    }

    try {
      isSaving = true;
      const response = await fetch(
        `${BASE_URL}/api/division/${context.divisionToAlter}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ division_title: titleValue }),
        }
      );

      if (!response.ok) {
        toast.error("Failed to update division");
        return;
      }

      toast.success("Changes saved");
      context.updateDivisionTitle(context.divisionToAlter, titleValue);
      context.divisionDialog = false;
    } finally {
      isSaving = false;
    }
  }

  $effect(() => {
    if (context.divisionToAlter) {
      untrack(() => {
        if (!context.divisionToAlter) return;
        const division = context.origDivision.find(
          (d) => d.division_pk === context.divisionToAlter
        );
        titleValue = division ? division.division_title : "";
      });
    }
  });
</script>

<MyDialog
  class="sm:max-w-[425px]"
  disableCloseButton={isSaving}
  bind:open={context.divisionDialog}
  onInteractOutside={(e) => {
    if (isSaving) e.preventDefault();
  }}
  escapeKeydownBehavior={isSaving ? "close" : "ignore"}
  onOpenChange={(open) => {
    if (!open && context.openFromPosition) context.positionDialog = true;
  }}
  onOpenChangeComplete={(open) => {
    if (!open) {
      context.openFromPosition = false;
      context.divisionToAlter = null;
    }
  }}
>
  <Dialog.Header>
    <Dialog.Title>
      {context.divisionToAlter
        ? "Edit Division"
        : "Add New Division"}</Dialog.Title
    >
    <Dialog.Description>
      All marked with asterisk are required
    </Dialog.Description>
  </Dialog.Header>

  <form onsubmit={context.divisionToAlter ? editDivision : saveNewDivision}>
    <div class="pb-4">
      <Label for="division_title" class="leading-6 gap-0"
        >Division Name<span class="text-red-600">&#42;</span>
      </Label>
      <Textarea
        class="w-full"
        required
        autoTrim
        autoHeight
        disabled={isSaving}
        id="division_title"
        name="division_title"
        bind:value={titleValue}
        placeholder="e.g., Admin and Research Division"
      />
    </div>
    <Dialog.Footer>
      <Dialog.Close
        disabled={isSaving}
        class={buttonVariants({ variant: "secondary" })}
        type="button"
      >
        {context.openFromPosition ? "Back to Position" : "Cancel"}</Dialog.Close
      >

      <Button type="submit" disabled={isSaving}>
        {context.divisionToAlter ? "Update Changes" : "Add Division"}</Button
      >
    </Dialog.Footer>
  </form>
</MyDialog>

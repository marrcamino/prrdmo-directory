<script lang="ts">
  import * as AlertDialog from "$lib/components/ui/alert-dialog/index.js";
  import { untrack } from "svelte";
  import { getPositionDivisionContext } from "./contex.svelte";
  import { toast } from "svelte-sonner";

  const context = getPositionDivisionContext();

  let isDeletable = $derived.by(() => {
    let valToReturn = true;

    if (context.divisionToAlter) {
      untrack(() => {
        const division_pk = context.divisionToAlter;

        if (!division_pk) valToReturn = true;

        const positions = context.origPositions.filter(
          (p) => p.division_fk === division_pk
        );

        if (!positions.length) {
          valToReturn = true;
          return;
        }

        valToReturn = !positions.length;
      });
    }

    return valToReturn;
  });

  let isDeleting = $state(false);

  async function deletePositon() {
    if (!context.divisionToAlter) return;

    try {
      isDeleting = true;
      const response = await fetch(
        `${BASE_URL}/api/division/${context.divisionToAlter}`,
        { method: "DELETE" }
      );

      if (!response.ok) {
        toast.error("Failed to delete position");
        return;
      }

      const newListOfDivisions = (await response.json())
        .divisions as Division[];

      toast.success("Division deleted successfully");
      context.divisionDelDialog = false;
      context.setDivisions(newListOfDivisions);
    } finally {
      isDeleting = false;
    }
  }
</script>

<AlertDialog.Root
  bind:open={context.divisionDelDialog}
  onOpenChangeComplete={(open) => {
    if (!open) {
      context.divisionToAlter = null;
      isDeletable = false;
    }
  }}
>
  <AlertDialog.Content>
    <AlertDialog.Header>
      <AlertDialog.Title
        data-deletable={!isDeletable ? "" : null}
        class="data-[deletable]:text-destructive"
      >
        {!isDeletable ? "Cannot Delete Division" : "Division Deletion"}
      </AlertDialog.Title>
      <AlertDialog.Description
        data-deletable={!isDeletable ? "" : null}
        class="data-[deletable]:text-destructive"
      >
        {#if isDeletable}
          Are you sure you want to delete this division? This action cannot be
          undone.
        {:else}
          This division cannot be deleted because it still contains one or more
          positions.
        {/if}
      </AlertDialog.Description>
    </AlertDialog.Header>
    <AlertDialog.Footer>
      <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
      <AlertDialog.Action
        disabled={!isDeletable || isDeleting}
        onclick={deletePositon}>Delete Position</AlertDialog.Action
      >
    </AlertDialog.Footer>
  </AlertDialog.Content>
</AlertDialog.Root>

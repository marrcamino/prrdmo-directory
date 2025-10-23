<script lang="ts">
  import * as AlertDialog from "$lib/components/ui/alert-dialog/index.js";
  import { untrack } from "svelte";
  import { getPositionDivisionContext } from "./contex.svelte";
  import { toast } from "svelte-sonner";

  const context = getPositionDivisionContext();

  let isDeleting = $state(false);

  let isDeletable = $derived.by(() => {
    let valToReturn = true;

    if (context.positionToAlter) {
      untrack(() => {
        //The id of a position that want to delete
        const position_pk = context.positionToAlter;

        if (!position_pk) valToReturn = true;

        const position = context.origPositions.find(
          (p) => p.position_pk === position_pk
        );

        if (!position) {
          valToReturn = true;
          return;
        }

        valToReturn = !position.employee_fk;
      });
    }

    return valToReturn;
  });

  async function deletePositon() {
    if (!context.positionToAlter) return;

    try {
      isDeleting = true;
      const response = await fetch(
        `${BASE_URL}/api/position/${context.positionToAlter}`,
        { method: "DELETE" }
      );

      if (!response.ok) {
        const err = await response.json();
        toast.error(err.message || "Failed to delete position");
        return;
      }

      toast.success("Position deleted successfully");
      context.postionDelDialog = false;
      context.deletePosition(context.positionToAlter);
    } finally {
      isDeleting = false;
    }
  }
</script>

<AlertDialog.Root
  bind:open={context.postionDelDialog}
  onOpenChangeComplete={(open) => {
    if (!open) context.positionToAlter = null;
  }}
>
  <AlertDialog.Content>
    <AlertDialog.Header>
      <AlertDialog.Title
        data-deletable={!isDeletable ? "" : null}
        class="data-[deletable]:text-destructive"
      >
        {!isDeletable ? "Cannot Delete Position" : "Position Deletion"}
      </AlertDialog.Title>
      <AlertDialog.Description
        data-deletable={!isDeletable ? "" : null}
        class="data-[deletable]:text-destructive"
      >
        {#if isDeletable}
          Are you sure you want to delete this position? This action cannot be
          undone.
        {:else}
          This position is currently assigned to an employee and cannot be
          deleted. Please unassign the employee before proceeding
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

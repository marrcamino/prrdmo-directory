<script lang="ts">
  import { Badge } from "$lib/components/ui/badge/index.js";
  import { Pencil } from "@lucide/svelte";
  import { fade } from "svelte/transition";
  import { getPositionDivisionContext } from "./contex.svelte";

  interface Props {
    employee_id: number | null;
    position_id: number;
    assignee: string;
  }
  const context = getPositionDivisionContext();

  let { employee_id, position_id, assignee }: Props = $props();

  function openAssignDialog() {
    context.assignDialog = true;
    context.selectedPositionId = position_id;
    context.assignDialogId = employee_id;
  }
</script>

{#if employee_id}
  <button
    in:fade
    onclick={openAssignDialog}
    class="rounded-md px-1.5 py-0.5 hover:bg-muted-foreground/20 cursor-pointer transition-opacity"
  >
    {assignee}
    <Pencil class="ml-1 text-muted-foreground size-3 inline -translate-y-0.5" />
  </button>
{:else}
  <div in:fade>
    <Badge
      onclick={openAssignDialog}
      variant="outline"
      class="border-green-600 text-green-600 bg-green-600/5 cursor-pointer hover:opacity-60"
    >
      Vacant
      <Pencil class="ml-1 text-muted-foreground" /></Badge
    >
  </div>
{/if}

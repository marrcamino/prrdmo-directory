<script lang="ts">
  import { EllipsisVertical } from "@lucide/svelte";
  import * as DropdownMenu from "$lib/components/ui/dropdown-menu/index.js";
  import { getPositionDivisionContext } from "./contex.svelte";

  interface Props {
    positionId: number;
  }

  let { positionId }: Props = $props();

  const context = getPositionDivisionContext();
</script>

<DropdownMenu.Root>
  <DropdownMenu.Trigger class="cursor-pointer px-2 py-1">
    <span class="sr-only">Open menu</span>
    <EllipsisVertical class="size-4 text-muted-foreground" />
  </DropdownMenu.Trigger>
  <DropdownMenu.Content align="end">
    <DropdownMenu.Group>
      <DropdownMenu.Label>Position</DropdownMenu.Label>
      <DropdownMenu.Item
        class="cursor-pointer"
        onclick={() => {
          context.positionToAlter = positionId;
          context.positionDialog = true;
        }}>Edit</DropdownMenu.Item
      >
      <DropdownMenu.Item
        class="cursor-pointer"
        onclick={() => {
          context.positionToAlter = positionId;
          context.postionDelDialog = true;
        }}>Delete</DropdownMenu.Item
      >
    </DropdownMenu.Group>
  </DropdownMenu.Content>
</DropdownMenu.Root>

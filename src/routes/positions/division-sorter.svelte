<script lang="ts">
  import { Button } from "$lib/components/ui/button";
  import { GripHorizontal } from "@lucide/svelte";
  import { onMount } from "svelte";
  import { dragHandle, dragHandleZone } from "svelte-dnd-action";
  import { toast } from "svelte-sonner";
  import { flip } from "svelte/animate";
  import { getPositionDivisionContext } from "./contex.svelte";

  type Item = Omit<Division, "division_pk"> & { id: number };

  type DndEvent = { detail: { items: Item[] } };

  let items: Item[] = $state([]);

  const context = getPositionDivisionContext();

  const flipDurationMs = 200;

  function handleDndConsiderColumns(e: DndEvent) {
    items = e.detail.items;
  }

  function handleDndFinalizeColumns(e: DndEvent) {
    items = e.detail.items;
  }

  async function saveDivisionOrder() {
    const response = await fetch(`${BASE_URL}/api/division/order`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        divisions: items.map((d, i) => ({
          division_pk: d.id,
          division_order: i + 1,
        })),
      }),
    });

    if (!response.ok) {
      const err = await response.json();
      toast.error(err.message || "Failed to update divisions");
      return;
    }

    toast.success("Changes saved");

    context.setDivisions(
      items.map((d, i) => ({
        division_pk: d.id,
        division_order: i + 1,
        division_title: d.division_title,
      }))
    );
    context.divisionIsSorting = false;
  }

  onMount(() => {
    items = $state
      .snapshot(context.divisions)
      .map((d) => ({ id: d.division_pk, ...d }))
      .sort((a, b) => a.division_order - b.division_order);
  });
</script>

<section
  class="flex w-full flex-col rounded-xl mt-8 items-center"
  use:dragHandleZone={{
    items: items,
    flipDurationMs,
    type: "columns",
  }}
  onconsider={handleDndConsiderColumns}
  onfinalize={handleDndFinalizeColumns}
>
  {#each items as column (column.id)}
    <div
      class="relative m-4 rounded-lg border bg-background p-2 w-xl"
      animate:flip={{ duration: flipDurationMs }}
    >
      <div
        use:dragHandle
        aria-label="drag-handle for {column.division_title}"
        class="peer/draghandle flex w-full text-muted-foreground hover:text-foreground"
      >
        <GripHorizontal class="m-auto size-4 transition-colors duration-300" />
      </div>
      <div
        class="mx-2 mb-2 w-max font-semibold text-foreground transition-opacity delay-150 peer-hover/draghandle:opacity-50"
        contenteditable="true"
      >
        {column.division_title}
      </div>
    </div>
  {/each}

  <div class="flex px-4 mb-4 gap-2 w-xl justify-end">
    <Button
      size="sm"
      variant="secondary"
      onclick={() => (context.divisionIsSorting = false)}>Cancel</Button
    >
    <Button size="sm" onclick={saveDivisionOrder}>Save Changes</Button>
  </div>
</section>

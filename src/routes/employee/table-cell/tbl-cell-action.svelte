<script lang="ts">
  import { Button } from "$lib/components/ui/button/index.js";
  import { getEmployeeContext } from "../context.svelte";

  interface Props {
    id: number;
  }

  let { id }: Props = $props();

  const context = getEmployeeContext();
</script>

<div class="place-self-end">
  <Button
    class="text-xs h-6 px-2"
    size="sm"
    type="button"
    variant="secondary"
    onclick={() => {
      context.idToAlter = id;
      context.infoSheet = true;
    }}>View</Button
  >
</div>

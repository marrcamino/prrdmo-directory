<script lang="ts">
  import Badge from "$lib/components/ui/badge/badge.svelte";
  import { getPositionDivisionContext } from "$routes/positions/contex.svelte";

  interface Props {
    employee_pk: number;
  }

  let { employee_pk }: Props = $props();

  const context = getPositionDivisionContext();
</script>

{#if context.getEmployeePosition(employee_pk)}
  <Badge class="bg-green-600/15 text-green-600"
    ><span class="-translate-y-[1px]">Active</span></Badge
  >
{:else}
  <Badge variant="secondary">
    <span class="-translate-y-[1px]">Inactive</span></Badge
  >
{/if}

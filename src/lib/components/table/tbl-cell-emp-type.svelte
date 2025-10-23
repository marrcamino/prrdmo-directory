<script lang="ts">
  import Badge from "$lib/components/ui/badge/badge.svelte";
  import { POSITION_TYPE_COLOR } from "$lib/ts/colors.const";
  import { POSITION_TYPE_MAP, type PositionKey } from "$lib/ts/constant";
  import { cn } from "$lib/utils";
  import { getPositionDivisionContext } from "$routes/positions/contex.svelte";

  type ReferenceKey = { employee_pk: number } | { position_type: PositionKey };

  interface Props {
    noDot?: boolean;
  }

  let props = $props<Props & ReferenceKey>();

  const context = getPositionDivisionContext();

  let key = $derived.by(() => {
    if (props.position_type) return props.position_type as PositionKey;

    if (!props.employee_pk) return undefined;
    return context.getEmployeePosition(props.employee_pk)?.position_type;

    // position ? position.position_type : (props.position_type as PositionKey)
  });
</script>

{#if key}
  <Badge variant="outline">
    {#if !props.noDot}
      <span class={cn("size-2 rounded-full", POSITION_TYPE_COLOR[key])}></span>
    {/if}
    <span class="-translate-y-[1px]">
      {POSITION_TYPE_MAP[key]}
    </span>
  </Badge>
{/if}

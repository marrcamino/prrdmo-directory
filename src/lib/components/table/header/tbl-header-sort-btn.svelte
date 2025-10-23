<script lang="ts">
  import { Button } from "$lib/components/ui/button/index.js";
  import {
    ArrowDownUp,
    ArrowDownZA,
    ArrowUpAZ,
    CalendarArrowDown,
    CalendarArrowUp,
    Component,
  } from "@lucide/svelte";
  import type { ComponentProps } from "svelte";

  interface Props extends ComponentProps<typeof Button> {
    title: string;
    isSorted: false | "asc" | "desc";
    sortType?: SortTypeKey;
    wrapperStyle?: string;
  }
  type SortDirection = "asc" | "desc" | "default";
  type SortTypeKey = "string" | "date";
  type SortIconMap = {
    [K in SortTypeKey]: Record<SortDirection, typeof Component>;
  };

  let {
    variant = "ghost",
    title,
    isSorted,
    sortType = "string",
    wrapperStyle: style,
    ...restProps
  }: Props = $props();

  const sortIcons: SortIconMap = {
    string: {
      asc: ArrowUpAZ,
      desc: ArrowDownZA,
      default: ArrowDownUp,
    },
    date: {
      asc: CalendarArrowUp,
      desc: CalendarArrowDown,
      default: ArrowDownUp,
    },
  };

  const icons = sortIcons[sortType];
</script>

<div {style}>
  <Button
    {...restProps}
    variant="outline"
    class="bg-accent h-7 text-xs px-2.5 group/sort "
  >
    {title}

    <div
      class="group-hover/sort:text-foreground text-muted-foreground [&_svg]:!size-3 transition-colors"
    >
      {#if isSorted === "asc"}
        <icons.asc />
      {:else if isSorted === "desc"}
        <icons.desc />
      {:else}
        <icons.default />
      {/if}
    </div>
  </Button>
</div>

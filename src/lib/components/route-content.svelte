<script lang="ts">
  import { ScrollArea } from "$lib/components/ui/scroll-area/index.js";
  import { useSidebar } from "$lib/components/ui/sidebar/context.svelte";
  import type { Snippet } from "svelte";
  import { Trigger as SidebarTrigger } from "$lib/components/ui/sidebar/index.js";
  import { cn } from "$lib/utils";
  interface Props {
    header?: Snippet<[]>;
    noScrollArea?: boolean;
    /** This must be a valid CSS height value, e.g. `100vh`, `100dvh - 6.5rem`, etc. */
    contentHeight?: string;
    headerClass?: string;
    children: Snippet;
  }

  let {
    header,
    noScrollArea,
    contentHeight = "100dvh - 3rem",
    headerClass,
    children,
  }: Props = $props();

  const sidebar = useSidebar();
</script>

<header
  class={cn(
    "sticky top-0 h-12 z-[2] flex shrink-0 items-center px-2 gap-2 border-b bg-background transition-[width,height] ease-linear print:hidden",
    headerClass
  )}
>
  <SidebarTrigger class="cursor-e-resize md:hidden text-muted-foreground" />
  <div class="flex w-full items-center gap-2">
    {#if header}
      <div
        class="flex flex-1 items-center justify-center gap-2 print:hidden print:size-0 print:overflow-clip"
      >
        {@render header()}
      </div>
    {/if}
  </div>
</header>

<div class="relative flex flex-1 flex-col gap-4" data-layout-content>
  <div class="flex-1">
    <!-- <div class="over min-h-[100vh] flex-1 md:min-h-min"> -->
    {#if noScrollArea}
      <div class="min-h-[calc(100vh-3rem)]">
        {@render children()}
      </div>
    {:else}
      <ScrollArea
        style="height: calc({contentHeight});"
        orientation="both"
        scrollbarXClasses="[&_[data-scroll-area-thumb]]:bg-muted-foreground/60"
        scrollbarYClasses="[&_[data-scroll-area-thumb]]:bg-muted-foreground/60 z-[1]"
        class="relative transition-[width] duration-200 ease-linear w-dvw
        {sidebar.open
          ? 'md:w-[calc(100dvw_-_var(--sidebar-width))] print:w-full'
          : 'md:w-[calc(100dvw_-_var(--sidebar-width-icon))] print:w-full'}"
      >
        {@render children()}
      </ScrollArea>
    {/if}
  </div>
</div>

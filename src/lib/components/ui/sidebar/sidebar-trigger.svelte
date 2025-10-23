<script lang="ts">
  import { Button } from "$lib/components/ui/button/index.js";
  import { cn } from "$lib/utils.js";
  import type { ComponentProps } from "svelte";
  import { useSidebar } from "./context.svelte.js";

  let {
    ref = $bindable(null),
    class: className,
    onclick,
    ...restProps
  }: ComponentProps<typeof Button> & {
    onclick?: (e: MouseEvent) => void;
  } = $props();

  const sidebar = useSidebar();
</script>

<Button
  type="button"
  onclick={(e) => {
    onclick?.(e);
    sidebar.toggle();
  }}
  size="icon"
  variant="ghost"
  data-sidebar="trigger"
  class={cn("h-7 w-7", className)}
  title="Toggle Sidebar (ctrl+b)"
  {...restProps}
>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    class="lucide-icon lucide lucide-panel-left"
  >
    <rect width="18" height="18" x="3" y="3" rx="2"></rect>
    <path d="M9 5v15"></path>
    <rect
      x="3"
      y="4"
      width="5"
      height="16"
      fill="currentColor"
      class="transition-opacity group-has-[[data-collapsible=icon]]/sidebar-wrapper:opacity-0"
    />
  </svg>
  <span class="sr-only">Toggle Sidebar</span>
</Button>

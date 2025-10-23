<script lang="ts">
  import { Dialog as DialogPrimitive } from "bits-ui";
  import XIcon from "@lucide/svelte/icons/x";
  import type { Snippet } from "svelte";
  import * as Dialog from "./index.js";
  import { cn, type WithoutChildrenOrChild } from "$lib/utils.js";
  import { clickoutside } from "@svelte-put/clickoutside";

  let {
    ref = $bindable(null),
    class: className,
    portalProps,
    children,
    showCloseButton = true,
    ...restProps
  }: WithoutChildrenOrChild<DialogPrimitive.ContentProps> & {
    portalProps?: DialogPrimitive.PortalProps;
    children: Snippet;
    showCloseButton?: boolean;
  } = $props();

  // const openState = getOpenStateContext();
</script>

<Dialog.Portal {...portalProps}>
  <Dialog.Overlay />

  <DialogPrimitive.Content
    bind:ref
    class={cn(
      "group/content fixed inset-0 duration-200 p-6 z-50 border-none outline-0 flex h-dvh w-dvw  overflow-y-auto data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:[&>div]:!scale-95",
      className
    )}
    {...restProps}
  >
    <!-- data-[state=closed]:[&>div]:!animate-out data-[state=closed]:[&>div]:!fade-out-0 data-[state=closed]:[&>div]:!zoom-out-95 -->
    <!-- group-data-[state=closed]/content:animate-out group-data-[state=closed]/content:fade-out-0
group-data-[state=closed]/content:zoom-out-95 -->

    <div
      class=" duration-200 group-data-[state=open]/content:animate-in group-data-[state=open]/content:fade-in-0 sm:max-w-lg w-full max-w-[calc(100%-2rem)] group-data-[state=open]/content:zoom-in-95 grid m-auto bg-background rounded-lg gap-4 border p-6 relative shadow-lg"
      use:clickoutside
      onclickoutside={() => {
        // if (openState.open) return;
        // console.log($state.snapshot(openState.open));
        // openState.open = false;
      }}
    >
      {@render children?.()}
      {#if showCloseButton}
        <DialogPrimitive.Close
          class="ring-offset-background cursor-pointer focus:ring-ring rounded-xs focus:outline-hidden absolute right-4 top-4 opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 disabled:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0"
        >
          <XIcon />
          <span class="sr-only">Close</span>
        </DialogPrimitive.Close>
      {/if}
    </div>
  </DialogPrimitive.Content>
</Dialog.Portal>

<!-- <Dialog.Portal {...portalProps}>
  <Dialog.Overlay />

  <DialogPrimitive.Content
    bind:ref
    data-slot="dialog-content"
    class={cn(
      " bg-background data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 fixed left-[50%] top-[50%] z-50 grid w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%] gap-4 rounded-lg border p-6 shadow-lg duration-200 sm:max-w-lg",
      className
    )}
    {...restProps}
  >
    {@render children?.()}
    {#if showCloseButton}
      <DialogPrimitive.Close
        class="ring-offset-background cursor-pointer focus:ring-ring rounded-xs focus:outline-hidden absolute right-4 top-4 opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 disabled:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0"
      >
        <XIcon />
        <span class="sr-only">Close</span>
      </DialogPrimitive.Close>
    {/if}
  </DialogPrimitive.Content>
</Dialog.Portal> -->

<!-- <div data-size="large" class="group/root">
	<div class="group-data-[size=large]/root:text-red-600">
		Lorem ipsum dolor sit, amet consectetur adipisicing elit. Nihil distinctio ducimus ipsa
		asperiores? Repellendus doloribus officiis accusantium alias corporis. Est aspernatur maxime ad?
		Alias quis minus harum fuga beatae libero.
	</div>
</div> -->

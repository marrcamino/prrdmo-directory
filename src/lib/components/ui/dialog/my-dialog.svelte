<script lang="ts">
  import {
    buttonVariants,
    type ButtonSize,
    type ButtonVariant,
  } from "$lib/components/ui/button/index.js";
  import { cn, type WithoutChildrenOrChild } from "$lib/utils.js";
  import XIcon from "@lucide/svelte/icons/x";
  import {
    Dialog,
    Dialog as DialogPrimitive,
    type DialogRootProps,
  } from "bits-ui";
  import type { Snippet } from "svelte";

  let {
    ref = $bindable(null),
    open = $bindable(false),
    onOpenChange,
    onOpenChangeComplete,
    class: className,
    portalProps,
    children,
    showCloseButton = true,
    dialogTrigger,
    dialogTriggerStyle,
    disableCloseButton = false,
    ...restProps
  }: WithoutChildrenOrChild<
    Omit<DialogPrimitive.ContentProps, "onInteractOutside">
  > & {
    portalProps?: DialogPrimitive.PortalProps;
    children: Snippet;
    showCloseButton?: boolean;
    onInteractOutside?: (event: PointerEvent) => void;
  } & Omit<DialogRootProps, "children"> & {
      showCloseButton?: boolean;
      disableCloseButton?: boolean;
      dialogTrigger?: Snippet<[]>;
      dialogTriggerStyle?: {
        variant?: ButtonVariant;
        size?: ButtonSize;
      };
    } = $props();
</script>

<Dialog.Root bind:open {onOpenChange} {onOpenChangeComplete}>
  {#if dialogTrigger}
    <Dialog.Trigger
      type="button"
      class={buttonVariants({
        variant: dialogTriggerStyle?.variant,
        size: dialogTriggerStyle?.size,
      })}>{@render dialogTrigger()}</Dialog.Trigger
    >
  {/if}
  <Dialog.Portal {...portalProps}>
    <Dialog.Overlay />

    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <DialogPrimitive.Content
      bind:ref
      class="group/content bg-black/50 fixed inset-0 duration-200 p-6 z-50 border-none outline-0 flex h-dvh w-dvw  overflow-y-auto data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:[&>div]:!scale-95"
      onpointerdown={(e) => {
        restProps.onInteractOutside?.(e);
        if (!e.defaultPrevented) open = false;
      }}
      {...restProps}
    >
      <!-- svelte-ignore a11y_click_events_have_key_events -->
      <div
        class={cn(
          "duration-200 group-data-[state=open]/content:animate-in group-data-[state=open]/content:fade-in-0 sm:max-w-lg w-full max-w-[calc(100%-2rem)] group-data-[state=open]/content:zoom-in-95 grid m-auto bg-background rounded-lg gap-4 border p-6 relative shadow-lg",
          className
        )}
        onpointerdown={(e) => {
          e.stopPropagation();
        }}
      >
        {@render children?.()}
        {#if showCloseButton}
          <DialogPrimitive.Close
            disabled={disableCloseButton}
            class="ring-offset-background disabled:opacity-50 cursor-pointer focus:ring-ring rounded-xs focus:outline-hidden absolute right-4 top-4 opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 disabled:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0"
          >
            <XIcon />
            <span class="sr-only">Close</span>
          </DialogPrimitive.Close>
        {/if}
      </div>
    </DialogPrimitive.Content>
  </Dialog.Portal>
</Dialog.Root>

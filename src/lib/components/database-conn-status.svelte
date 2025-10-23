<script lang="ts">
  import { DatabaseZap } from "@lucide/svelte";
  import { fade, slide } from "svelte/transition";

  interface Props {
    ready: boolean | null;
  }

  let { ready = $bindable(false) }: Props = $props();
</script>

<div
  class="z-10 h-dvh w-dvw flex items-center justify-center font-semibold flex-col fixed bg-background"
  out:fade
>
  <div class="block {ready === null ? 'animate-text-color' : 'text-red-600'}">
    <DatabaseZap class="size-24" />
  </div>
  <div class="mt-4 text-center text-lg">
    {#if ready === null}
      <div class="flex">
        <div>Connecting to</div>
        <div class="w-[100px] text-left pl-1">
          <span class="dots text-lg font-semibold text-current inline">
            database
          </span>
        </div>
      </div>
    {:else}
      Can't connect to database
      <div in:slide={{ axis: "y" }}>
        <div
          in:fade={{ delay: 200 }}
          class="text-muted-foreground font-medium text-sm"
        >
          Server might not be running. <button
            class="underline"
            onclick={() => location.reload()}>Reload page</button
          >
        </div>
      </div>
    {/if}
  </div>
</div>

<style>
  @keyframes pulseTextColor {
    0% {
      color: #6b7280; /* muted foreground, e.g., text-gray-500 */
    }
    50% {
      color: #16a34a; /* green-600 */
    }
    100% {
      color: #6b7280;
    }
  }

  .animate-text-color {
    animation: pulseTextColor 800ms ease-in-out infinite;
  }

  @keyframes dots {
    0% {
      content: "";
    }
    20% {
      content: ".";
    }
    40% {
      content: "..";
    }
    60% {
      content: "...";
    }
    80%,
    100% {
      content: "";
    }
  }

  .dots::after {
    display: inline-block;
    animation: dots 1.5s steps(4, end) infinite;
    content: "";
  }
</style>

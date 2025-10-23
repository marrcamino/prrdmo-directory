<script lang="ts">
  import Input from "$lib/components/ui/input/input.svelte";
  import { Search, X } from "@lucide/svelte";

  interface Props {
    value?: string;
    placeholder?: string;
    ref?: HTMLElement | null;
  }

  let {
    value = $bindable(""),
    placeholder = "Search here...",
    ref = $bindable(null),
  }: Props = $props();
</script>

<label for="search" class="flex relative w-full max-w-[550px]">
  {#if value}
    <button
      data-has-value={value ? "" : null}
      type="button"
      class="data-[has-value]:opacity-100 opacity-0 absolute left-2 top-2 translate-y-[1px] cursor-pointer hover:text-foreground transition-[colors,opacity] text-muted-foreground"
      onclick={() => {
        value = "";
        ref?.focus();
      }}
    >
      <X class="size-4" />
    </button>
  {:else}
    <Search class="text-muted-foreground size-4 absolute left-2 top-2" />
  {/if}
  <span class="sr-only">search</span>
  <Input
    class="max-w-[550px] w-full text-xs h-8 placeholder:text-[.8rem] pl-8"
    bind:value
    bind:ref
    id="search"
    type="text"
    {placeholder}
    autocorrect="off"
    autocomplete="off"
    spellcheck="false"
    autocapitalize="off"
    onfocus={(e) => (e.target as HTMLInputElement).select()}
  />
</label>

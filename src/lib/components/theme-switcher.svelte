<script lang="ts">
  import { buttonVariants } from "$lib/components/ui/button/index.js";
  import * as DropdownMenu from "$lib/components/ui/dropdown-menu/index.js";
  import {
    Menu,
    MenuButton,
    MenuItem,
  } from "$lib/components/ui/sidebar/index.js";
  import { Monitor, Moon, Sun } from "@lucide/svelte";
  import { mode, resetMode, setMode, toggleMode } from "mode-watcher";
  import { fade } from "svelte/transition";
  let {
    type = "switch",
  }: { type?: "switch" | "toggle" | "sidebar-button" | "dropdown" } = $props();
</script>

{#if type === "switch"}
  <button
    onclick={toggleMode}
    class="flex w-11 items-center rounded-full border bg-muted p-0.5 cursor-auto transition-colors duration-300"
    aria-label="Toggle theme"
  >
    <div
      class="flex h-5 w-5 transform items-center justify-center rounded-full bg-background p-1 shadow transition-transform duration-300
  		{mode.current == undefined ? 'translate-x-[0.6rem] bg-transparent' : ''}"
      class:translate-x-[1.20rem]={mode.current === "dark"}
    >
      {#if mode.current === "dark"}
        <span in:fade class="size-4"
          ><Moon class="h-full w-full text-foreground" /></span
        >
      {:else if mode.current === "light"}
        <span in:fade class="size-4"
          ><Sun class="h-full w-full text-foreground" /></span
        >
      {:else}
        <Monitor />
      {/if}
    </div>
  </button>
{:else if type === "dropdown"}
  <DropdownMenu.Root>
    <DropdownMenu.Trigger
      class={buttonVariants({
        variant: "ghost",
        className: "px-3 cursor-auto",
      })}
    >
      {#if mode.current === "dark"}
        <span in:fade class="size-4"
          ><Moon class="h-full w-full text-foreground" /></span
        >
      {:else if mode.current === "light"}
        <span in:fade class="size-4"
          ><Sun class="h-full w-full text-foreground" /></span
        >
      {:else}
        <Monitor />
      {/if}
    </DropdownMenu.Trigger>
    <DropdownMenu.Content class="w-56" side="right" align="start">
      <DropdownMenu.Group>
        <DropdownMenu.Item onclick={() => setMode("light")}>
          <Sun class="h-full w-full text-foreground" />
          <span>Light</span>
        </DropdownMenu.Item>
        <DropdownMenu.Item onclick={() => setMode("dark")}>
          <Moon class="h-full w-full text-foreground" />
          <span>Dark</span>
        </DropdownMenu.Item>
        <DropdownMenu.Item onclick={() => resetMode()}>
          <Monitor class="h-full w-full text-foreground" />
          <span>System</span>
        </DropdownMenu.Item>
      </DropdownMenu.Group>
    </DropdownMenu.Content>
  </DropdownMenu.Root>
{:else if type === "sidebar-button"}
  <Menu>
    <MenuItem>
      <MenuButton
        class="relative flex items-center transition-colors duration-300 [&_svg]:size-4 cursor-auto"
        onclick={toggleMode}
        aria-label="Toggle theme"
      >
        {#if mode.current === "dark"}
          <span in:fade>{@render dark()}</span>
        {:else if mode.current === "light"}
          <span in:fade>{@render light()}</span>
        {:else}
          <Monitor />
        {/if}
        <!-- <div class="font-medium capitalize overflow-hidden text-nowrap">
          {mode.current} Theme
        </div> -->
      </MenuButton>
    </MenuItem>
  </Menu>
{:else}
  <button
    class="relative flex items-center rounded-full p-1.5 transition-colors duration-300 [&_svg]:size-4 cursor-auto"
    onclick={toggleMode}
    aria-label="Toggle theme"
  >
    {#if mode.current === "dark"}
      <span in:fade>{@render dark()}</span>
    {:else if mode.current === "light"}
      <span in:fade>{@render light()}</span>
    {:else}
      <Monitor />
    {/if}
  </button>
{/if}

{#snippet light()}
  <Sun
    class="size-full text-foreground rotate-0 scale-100 !transition-all dark:-rotate-90 dark:scale-0"
  />
{/snippet}

{#snippet dark()}
  <Moon
    class="absolute size-full text-foreground rotate-90 scale-0 !transition-all dark:rotate-0 dark:scale-100"
  />
{/snippet}

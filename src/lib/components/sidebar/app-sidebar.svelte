<script lang="ts">
  import * as Sidebar from "$lib/components/ui/sidebar/index.js";
  import { ROUTES } from "$lib/routes";
  import { onMount, type ComponentProps } from "svelte";
  import ThemeSwitcher from "../theme-switcher.svelte";

  let currentURL = $state("");

  let {
    ref = $bindable(null),
    collapsible = "icon",
    ...restProps
  }: ComponentProps<typeof Sidebar.Root> = $props();

  onMount(() => {
    currentURL = window.location.href.split("#")[1];

    const handleHashChange = () => {
      currentURL = window.location.href.split("#")[1];
    };

    window.addEventListener("hashchange", handleHashChange);

    return () => {
      window.removeEventListener("hashchange", handleHashChange);
    };
  });
</script>

<Sidebar.Root {collapsible} {...restProps}>
  <Sidebar.Header class="flex-row items-center">
    <Sidebar.Menu>
      <Sidebar.MenuItem>
        <div
          class="ring-sidebar-ring active:text-sidebar-accent-foreground data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground data-[state=open]:hover:bg-sidebar-accent data-[state=open]:hover:text-sidebar-accent-foreground flex w-full items-center gap-2 overflow-hidden rounded-md text-left outline-none transition-[width,height,padding] focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-50 group-has-[[data-sidebar=menu-action]]/menu-item:pr-8 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-[active=true]:font-medium group-data-[collapsible=icon]:!size-8 [&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0 hover:text-sidebar-accent-foreground text-sm group-data-[collapsible=icon]:!p-0 hover:bg-transparent active:bg-transparent p-0 h-8"
        >
          <div
            class="text-sidebar-primary-foreground justify-center flex aspect-square size-8 items-center rounded-lg p-1 relative"
          >
            <Sidebar.Trigger
              onclick={(e) => e.stopPropagation()}
              class="cursor-e-resize hover:bg-sidebar-accent bg-sidebar left-0.5 text-muted-foreground"
            />
          </div>
          <div class="grid flex-1 text-left text-sm leading-tight">
            <span class="truncate font-medium">PDDRMO</span>
            <span class="truncate text-xs">Directory</span>
          </div>
        </div>
      </Sidebar.MenuItem>
    </Sidebar.Menu>

    <a href="./" class="size-8 aspect-square p-1">
      <img
        src="./favicon.png"
        alt="app logo"
        class="size-full group-data-[state=collapsed]:opacity-0 pointer-events-none transition-opacity"
      />
    </a>
  </Sidebar.Header>
  <Sidebar.Content>
    <Sidebar.Group>
      <Sidebar.GroupLabel>Main</Sidebar.GroupLabel>
      <Sidebar.GroupContent>
        <Sidebar.Menu>
          {#each ROUTES as { url, title, icon: Icon } (url)}
            <Sidebar.MenuItem>
              <Sidebar.MenuButton
                isActive={currentURL === url.replace(/^\#/, "")}
              >
                {#snippet tooltipContent()}
                  {title}
                {/snippet}
                {#snippet child({ props })}
                  <a href={url} {...props}>
                    <Icon />
                    <span> {title}</span>
                  </a>
                {/snippet}
              </Sidebar.MenuButton>
            </Sidebar.MenuItem>
          {/each}
        </Sidebar.Menu>
      </Sidebar.GroupContent>
    </Sidebar.Group>
  </Sidebar.Content>

  <Sidebar.Footer>
    <ThemeSwitcher type="sidebar-button" />
  </Sidebar.Footer>
</Sidebar.Root>

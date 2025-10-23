<script lang="ts">
  import { formatFullName } from "$lib/utils";
  import { getEmployeeContext } from "../context.svelte";

  interface Props {
    profile: string | null;
    lastname: string;
    firstname: string;
    middlename: string | null;
    extension: string | null;
  }

  let { profile, lastname, firstname, middlename, extension }: Props = $props();

  const context = getEmployeeContext();

  let fallbackName = $derived(
    formatFullName(
      {
        lastName: lastname,
        firstName: firstname,
        middleName: middlename,
        nameExtension: extension,
      },
      {
        order: "lastname",
      }
    )
  );
</script>

<div class="flex gap-2 items-center min-w-[300px]">
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    data-no-profile={profile ? null : ""}
    class="size-6 border cursor-pointer data-[no-profile]:pointer-events-none rounded-full overflow-clip"
    onclick={() => {
      context.imageToPreview = profile;
      context.imageToPreviewDialog = true;
    }}
  >
    {#if profile}
      <img
        src={profile}
        alt="user profile"
        class="aspect-square size-full"
        onerror={() => (profile = null)}
      />
    {:else}
      <div class="size-full flex text-[0.65rem] bg-muted">
        <span class="m-auto text-muted-foreground uppercase">
          {firstname.at(0)}{lastname.at(0)}
        </span>
      </div>
    {/if}
  </div>

  <span>{fallbackName}</span>
</div>

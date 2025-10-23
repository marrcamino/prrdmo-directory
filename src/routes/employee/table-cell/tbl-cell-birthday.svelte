<script lang="ts">
  import CalendarDaysIcon from "@lucide/svelte/icons/calendar-days";
  import * as Avatar from "$lib/components/ui/avatar/index.js";
  import * as HoverCard from "$lib/components/ui/hover-card/index.js";
  import { Cake } from "@lucide/svelte";
  import { formatDate } from "$lib/utils";

  interface Props {
    birthday: string;
  }

  let { birthday }: Props = $props();

  let value = $derived(checkUpcomingBirthday(birthday));
  let todayIsBirthday = $derived(
    typeof value === "string"
      ? false
      : value.label.toLowerCase().includes("today")
  );

  function checkUpcomingBirthday(birthdate: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0); // normalize time

    const birth = new Date(birthdate);
    birth.setHours(0, 0, 0, 0); // normalize time

    // Set birthday to this year
    let nextBirthday = new Date(
      today.getFullYear(),
      birth.getMonth(),
      birth.getDate()
    );

    if (nextBirthday < today) nextBirthday.setFullYear(today.getFullYear() + 1);

    const age = Math.max(1, nextBirthday.getFullYear() - birth.getFullYear());

    const diffDays = Math.ceil(
      (nextBirthday.getTime() - today.getTime()) / 86400000
    );

    const labelMap: Record<number, string> = {
      0: "Today",
      1: "Tomorrow",
      2: "In 2 days",
      3: "In 3 days",
    };

    if (labelMap[diffDays]) {
      return { label: labelMap[diffDays], age };
    }

    return nextBirthday.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }
</script>

{#if typeof value === "string"}
  <div class="ml-1">
    {formatDate(birthday)}
  </div>
{:else}
  <HoverCard.Root closeDelay={0}>
    <HoverCard.Trigger
      class="rounded-sm cursor-pointer underline decoration-muted-foreground/80 underline-offset-1 decoration-dashed hover:decoration-foreground"
    >
      <div class="text-sm text-center w-max">
        <div class="leading-3 font-semibold">
          {formatDate(birthday, { format: "long" }).split(",")[0]}
        </div>
        <div class="flex gap-1 items-center text-xs">
          <Cake class="size-3.5  {todayIsBirthday ? 'text-red-600' : ''}" />
          {value.label}
        </div>
      </div>
    </HoverCard.Trigger>
    <HoverCard.Content class="w-max">
      <div class="flex justify-between space-x-4">
        <div>
          <Cake class="size-6  {todayIsBirthday ? 'text-red-600' : ''}" />
        </div>
        <div class="space-y-1">
          <div class="flex items-center text-muted-foreground text-xs">
            <CalendarDaysIcon class="mr-2 size-4 opacity-80" />
            <span class="">
              {formatDate(birthday, { format: "long" })}
            </span>
          </div>
          <p class="text-sm">
            {todayIsBirthday ? "Turned" : "Turns"}
            <span class="font-semibold">{value.age}</span>
            {value.label}
          </p>
        </div>
      </div>
    </HoverCard.Content>
  </HoverCard.Root>
{/if}

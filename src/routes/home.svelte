<script lang="ts">
  import { getGlobalContext } from "$lib/app.context.svelte";
  import BirthdayList from "$lib/components/print/birthday-list.svelte";
  import RouteContent from "$lib/components/route-content.svelte";
  import { Badge } from "$lib/components/ui/badge/index.js";
  import * as Card from "$lib/components/ui/card/index.js";
  import * as Table from "$lib/components/ui/table/index.js";
  import { cn, formatDate, formatFullName } from "$lib/utils";
  import { Briefcase, BriefcaseBusiness, Cake, Users } from "@lucide/svelte";

  const context = getGlobalContext();

  const CARD_WRAPPER = cn(
    "flex flex-wrap gap-4 p-4 pt-2 overflow-x-hidden *:data-[slot=card]:flex-1 *:data-[slot=card]:min-w-[220px] *:data-[slot=card]:max-w-[320px]*:data-[slot=card]:bg-gradient-to-t  *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card *:data-[slot=card]:shadow-xs *:data-[slot=card]:bg-gradient-to-t"
  );
</script>

<svelte:head>
  <title>Dashboard</title>
</svelte:head>

<RouteContent noScrollArea>
  {#snippet header()}
    <div class="font-bold mr-auto">Dashboard</div>
  {/snippet}
  <!-- *:data-[slot=card]:from-primary/5 -->
  <div class="print:hidden">
    <div class="px-4 pt-4 font-bold text-xl">Positions</div>
    <div class={CARD_WRAPPER}>
      <Card.Root class="@container/card max-w-[300px] from-green-500/30">
        <Card.Header>
          <Card.Description>Total Positions</Card.Description>
          <Card.Title
            class="@[250px]/card:text-3xl text-2xl font-semibold tabular-nums "
          >
            {context.totalPermanentPositions + context.totalJobOrderPositions}
          </Card.Title>
          <Card.Action><Briefcase /></Card.Action>
        </Card.Header>
        <Card.Footer class="flex-col items-start gap-1.5 text-sm">
          <div class="line-clamp-1 flex gap-2 font-medium">
            <Badge>
              Filled {context.totalFilledPermanentPositions +
                context.totalFilledJobOrderPositions}
            </Badge>
            <Badge>
              Vacant {context.totalVacantPermanentPositions +
                context.totalVacantJobOrderPositions}
            </Badge>
          </div>
        </Card.Footer>
      </Card.Root>

      <Card.Root class="@container/card max-w-[300px] from-emerald-500/30">
        <Card.Header>
          <Card.Description>Total Permanent Positions</Card.Description>
          <Card.Title
            class="@[250px]/card:text-3xl text-2xl font-semibold tabular-nums "
          >
            {context.totalPermanentPositions}
          </Card.Title>
          <Card.Action><Briefcase /></Card.Action>
        </Card.Header>
        <Card.Footer class="flex-col items-start gap-1.5 text-sm">
          <div class="line-clamp-1 flex gap-2 font-medium">
            <Badge>
              Filled {context.totalFilledPermanentPositions}
            </Badge>
            <Badge>
              Vacant {context.totalVacantPermanentPositions}
            </Badge>
          </div>
        </Card.Footer>
      </Card.Root>

      <Card.Root class="@container/card max-w-[300px] from-teal-500/30">
        <Card.Header>
          <Card.Description>Total Job Order Positions</Card.Description>
          <Card.Title
            class="@[250px]/card:text-3xl text-2xl font-semibold tabular-nums "
          >
            {context.totalJobOrderPositions}
          </Card.Title>
          <Card.Action><BriefcaseBusiness /></Card.Action>
        </Card.Header>
        <Card.Footer class="flex-col items-start gap-1.5 text-sm">
          <div class="line-clamp-1 flex gap-2 font-medium">
            <Badge>
              Filled {context.totalFilledJobOrderPositions}
            </Badge>
            <Badge>
              Vacant {context.totalVacantJobOrderPositions}
            </Badge>
          </div>
        </Card.Footer>
      </Card.Root>
    </div>

    <div class="px-4 pt-4 font-bold text-xl">Employees</div>

    <div class={CARD_WRAPPER}>
      <Card.Root class="@container/card max-w-[300px] from-orange-500/30">
        <Card.Header>
          <Card.Description>Total Active Employees</Card.Description>
          <Card.Title
            class="@[250px]/card:text-3xl text-2xl font-semibold tabular-nums "
          >
            {context.totalActiveEmployees}
          </Card.Title>
          <Card.Action><Users /></Card.Action>
        </Card.Header>
        <Card.Footer class="flex-col items-start gap-1.5 text-sm">
          <div class="line-clamp-1 flex gap-2 font-medium">
            <Badge>
              Regular {context.totalRegularEmployees}
            </Badge>
            <Badge>COS {context.totalCOSEmployees}</Badge>
            <Badge>JO {context.totalJOEmployees}</Badge>
          </div>
        </Card.Footer>
      </Card.Root>
      <Card.Root class="@container/card max-w-[300px] from-yellow-500/30">
        <Card.Header>
          <Card.Description>Monthly Birthday</Card.Description>
          <Card.Title
            class="@[250px]/card:text-3xl text-2xl font-semibold tabular-nums "
          >
            {context.totalMonthlyBirthdays}
          </Card.Title>
          <Card.Action><Cake /></Card.Action>
        </Card.Header>
        <Card.Footer class="flex-col items-start gap-1.5 text-sm">
          <div class="line-clamp-1 flex gap-2 font-medium">
            <Badge>Today {context.totalTodayBirthdays}</Badge>
            <Badge>
              Upcoming {context.totalUpcomingBirthdays.length}
            </Badge>
          </div>
        </Card.Footer>
      </Card.Root>
    </div>
  </div>
  <div class="px-4 pb-10">
    <BirthdayList dashboardOnly />
  </div>
</RouteContent>

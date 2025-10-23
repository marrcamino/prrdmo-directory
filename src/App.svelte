<script lang="ts">
  import { setGlobalContext } from "$lib/app.context.svelte";
  import DatabaseConnStatus from "$lib/components/database-conn-status.svelte";
  import AppSidebar from "$lib/components/sidebar/app-sidebar.svelte";
  import * as Sidebar from "$lib/components/ui/sidebar/index.js";
  import { Toaster } from "$lib/components/ui/sonner/index.js";
  import { ROUTES } from "$lib/routes";
  import { setEmployeeContext } from "$routes/employee/context.svelte";
  import { ModeWatcher } from "mode-watcher";
  import { onMount, untrack } from "svelte";
  import Router from "svelte-spa-router";
  import { fade } from "svelte/transition";
  import "./app.css";
  import { setPositionDivisionContext } from "./routes/positions/contex.svelte";

  const routes = Object.fromEntries(
    ROUTES.map((route) => [route.url.slice(1), route.page])
  );

  let ready: boolean | null = $state(null);
  const positionDivisionContext = setPositionDivisionContext();
  const employeeContext = setEmployeeContext();
  const globalContext = setGlobalContext();

  // $inspect(positionDivisionContext.positions).with(console.trace);

  async function getDivision() {
    const res = await fetch(`${BASE_URL}/api/division`);
    if (res.ok) return positionDivisionContext.setDivisions(await res.json());
    console.error("Failed to fetch divisions");
  }

  async function getPositionWithEmployee() {
    const res = await fetch(`${BASE_URL}/api/position/`);
    if (res.ok) return (await res.json()) as Position[];
    console.error("Failed to fetch positions");
    return [];
  }

  function setOrientation(newOrientation: "portrait" | "landscape") {
    // Remove any old print stylesheet
    document
      .querySelectorAll("link[data-print-style]")
      .forEach((link) => link.remove());

    // Add new one
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href =
      newOrientation === "portrait"
        ? "./css/print-portrait.css"
        : "./css/print-landscape.css";
    link.dataset.printStyle = "";
    document.head.appendChild(link);
  }

  // Positions
  $effect(() => {
    const positions = $state.snapshot(positionDivisionContext.origPositions);

    // Permanent Positions
    untrack(() => {
      globalContext.totalPermanentPositions = positions.filter(
        (p) => p.position_type < 2
      ).length;

      globalContext.totalFilledPermanentPositions = positions
        .filter((p) => p.employee_fk)
        .filter((p) => p.position_type < 2).length;

      globalContext.totalVacantPermanentPositions = positions
        .filter((p) => p.employee_fk === null)
        .filter((p) => p.position_type < 2).length;
    });

    untrack(() => {
      globalContext.totalJobOrderPositions = positions.filter(
        (p) => p.position_type === 4
      ).length;

      globalContext.totalFilledJobOrderPositions = positions
        .filter((p) => p.employee_fk)
        .filter((p) => p.position_type === 4).length;

      globalContext.totalVacantJobOrderPositions = positions
        .filter((p) => p.employee_fk === null)
        .filter((p) => p.position_type === 4).length;
    });
  });

  // Employees
  $effect(() => {
    const positions = $state.snapshot(positionDivisionContext.origPositions);
    const employees = $state.snapshot(employeeContext.origEmployees);

    untrack(() => {
      const positionsWithAssignee = positions.filter((p) => p.employee_fk);

      globalContext.totalRegularEmployees = positionsWithAssignee.filter(
        (p) => p.position_type === 1
      ).length;

      globalContext.totalCOSEmployees = positionsWithAssignee.filter(
        (p) => p.position_type === 2
      ).length;

      globalContext.totalJOEmployees = positionsWithAssignee.filter(
        (p) => p.position_type === 3
      ).length;

      globalContext.totalActiveEmployees = positionsWithAssignee.length;

      // Monthly Birthdays
      const activeEmployeeIds = new Set(
        positionsWithAssignee.map((e) => e.employee_fk)
      );
      const today = new Date().toISOString().split("T")[0];

      const currentMonthBirthdays = employees
        .filter((e) => activeEmployeeIds.has(e.employee_pk))
        .filter((e) => e.birthday.slice(5, 7) === today.slice(5, 7));

      globalContext.totalMonthlyBirthdays = currentMonthBirthdays.length;
      globalContext.totalTodayBirthdays = currentMonthBirthdays.filter(
        (e) => e.birthday.slice(5) === today.slice(5)
      ).length;
      globalContext.totalUpcomingBirthdays = currentMonthBirthdays.filter(
        (e) => Number(e.birthday.slice(8)) > Number(today.slice(8))
      );
    });
  });

  // Print Orientation
  $effect(() => {
    globalContext.printOrientation;

    untrack(() => {
      setOrientation($state.snapshot(globalContext.printOrientation));
    });
  });

  onMount(() => {
    fetch("http://127.0.0.1:5000/api/location")
      .then(async () => {
        // The order here is important,
        // Employee must be set first before setting the positions
        await employeeContext.init();
        await getDivision();
        const fetchPositions = await getPositionWithEmployee();
        positionDivisionContext.setPosition(
          fetchPositions,
          $state.snapshot(employeeContext.origEmployees)
        );
        ready = true;
      })
      .catch(() => {
        ready = false;
      });

    const handleHashChange = () => {
      if (
        ["/positions", "/employee"].includes(window.location.href.split("#")[1])
      ) {
        positionDivisionContext.resetFilters();
      }
    };

    window.addEventListener("hashchange", handleHashChange);

    return () => {
      window.removeEventListener("hashchange", handleHashChange);
    };
  });
</script>

{#if ready}
  <div in:fade={{ delay: 350 }}>
    <Sidebar.Provider>
      <AppSidebar />
      <Sidebar.Inset>
        <Router {routes} useHash={true} />
      </Sidebar.Inset>
    </Sidebar.Provider>
  </div>
{:else}
  <DatabaseConnStatus bind:ready />
{/if}

<ModeWatcher defaultMode={"system"} />
<Toaster richColors position="top-left" />

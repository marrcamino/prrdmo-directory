import { getContext, setContext } from "svelte";
import type { EmployeeStatusTypeKey } from "./ts/constant";

const GLOBAL_CONTEXT_KEY = Symbol("globalContext");

function createGlobalContext() {
  let employmentStatus: EmployeeStatusTypeKey = $state("active");

  // Employees
  let totalActiveEmployees = $state(0);
  let totalRegularEmployees = $state(0);
  let totalCOSEmployees = $state(0);
  let totalJOEmployees = $state(0);

  // Permanent Positions
  let totalPermanentPositions = $state(0);
  let totalFilledPermanentPositions = $state(0);
  let totalVacantPermanentPositions = $state(0);

  // Job Order Positions
  let totalJobOrderPositions = $state(0);
  let totalFilledJobOrderPositions = $state(0);
  let totalVacantJobOrderPositions = $state(0);

  // Birthdays
  let totalMonthlyBirthdays = $state(0);
  let totalTodayBirthdays = $state(0);
  let totalUpcomingBirthdays: Employee[] = $state([]);

  let printOrientation = $state<"portrait" | "landscape">("portrait");

  return {
    // Getters
    get employmentStatus() {
      return employmentStatus;
    },
    get totalActiveEmployees() {
      return totalActiveEmployees;
    },
    get totalRegularEmployees() {
      return totalRegularEmployees;
    },
    get totalCOSEmployees() {
      return totalCOSEmployees;
    },
    get totalJOEmployees() {
      return totalJOEmployees;
    },
    get totalPermanentPositions() {
      return totalPermanentPositions;
    },
    get totalFilledPermanentPositions() {
      return totalFilledPermanentPositions;
    },
    get totalVacantPermanentPositions() {
      return totalVacantPermanentPositions;
    },
    get totalJobOrderPositions() {
      return totalJobOrderPositions;
    },
    get totalFilledJobOrderPositions() {
      return totalFilledJobOrderPositions;
    },
    get totalVacantJobOrderPositions() {
      return totalVacantJobOrderPositions;
    },
    get totalMonthlyBirthdays() {
      return totalMonthlyBirthdays;
    },
    get totalTodayBirthdays() {
      return totalTodayBirthdays;
    },
    get totalUpcomingBirthdays() {
      return totalUpcomingBirthdays;
    },
    get printOrientation() {
      return printOrientation;
    },

    // Setters
    set printOrientation(value: "portrait" | "landscape") {
      printOrientation = value;
    },
    set employmentStatus(value: EmployeeStatusTypeKey) {
      employmentStatus = value;
    },
    set totalActiveEmployees(value: number) {
      totalActiveEmployees = value;
    },
    set totalRegularEmployees(value: number) {
      totalRegularEmployees = value;
    },
    set totalCOSEmployees(value: number) {
      totalCOSEmployees = value;
    },
    set totalJOEmployees(value: number) {
      totalJOEmployees = value;
    },
    set totalPermanentPositions(value: number) {
      totalPermanentPositions = value;
    },
    set totalFilledPermanentPositions(value: number) {
      totalFilledPermanentPositions = value;
    },
    set totalVacantPermanentPositions(value: number) {
      totalVacantPermanentPositions = value;
    },
    set totalJobOrderPositions(value: number) {
      totalJobOrderPositions = value;
    },
    set totalFilledJobOrderPositions(value: number) {
      totalFilledJobOrderPositions = value;
    },
    set totalVacantJobOrderPositions(value: number) {
      totalVacantJobOrderPositions = value;
    },
    set totalMonthlyBirthdays(value: number) {
      totalMonthlyBirthdays = value;
    },
    set totalTodayBirthdays(value: number) {
      totalTodayBirthdays = value;
    },
    set totalUpcomingBirthdays(value: Employee[]) {
      totalUpcomingBirthdays = value;
    },
  };
}

export type GlobalContext = ReturnType<typeof createGlobalContext>;

export function setGlobalContext() {
  return setContext(GLOBAL_CONTEXT_KEY, createGlobalContext());
}

export function getGlobalContext() {
  return getContext(GLOBAL_CONTEXT_KEY) as GlobalContext;
}

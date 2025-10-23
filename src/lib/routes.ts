import Employee from "$routes/employee/_index.svelte";
import Home from "$routes/home.svelte";
import Positions from "$routes/positions/_index.svelte";
import Test from "$routes/_test.svelte";
import {
  Briefcase,
  LayoutDashboard,
  Users,
  FlaskConical,
  type IconProps,
} from "@lucide/svelte/icons";
import { type Component } from "svelte";

type ROUTES_MAP = {
  title: string;
  url: string;
  icon: Component<IconProps, {}, "">;
  page: Component;
};

export const ROUTES: ROUTES_MAP[] = [
  {
    title: "Dashboard",
    url: "#/",
    icon: LayoutDashboard,
    page: Home,
  },
  {
    title: "Employees",
    url: "#/employee",
    icon: Users,
    page: Employee,
  },

  {
    title: "Positions",
    url: "#/positions",
    icon: Briefcase,
    page: Positions,
  },

  // {
  //   title: "Test",
  //   url: "#/test",
  //   icon: FlaskConical,
  //   page: Test,
  // },
];

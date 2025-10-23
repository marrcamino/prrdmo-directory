import { getContext, setContext, tick } from "svelte";
import type { TblPositionColDef } from "./tbl-schema";
import type { PositionKey } from "$lib/ts/constant";
import { formatFullName } from "$lib/utils";

const EMPLOYEE_CONTEXT_KEY = Symbol("positionContextKey");

function createPostionContext() {
  let _origPositions = $state<TblPositionColDef[]>([]);
  let _origDivision = $state<Division[]>([]);

  let positions = $state<TblPositionColDef[]>([]);
  let divisions = $state<Division[]>([]);

  let positionDialog = $state(false);
  let divisionDialog = $state(false);

  let openFromPosition = $state(false);

  let selectedPositionId: null | number = $state(null);

  let divisionFilterKey: number | null = $state(null);
  let searchValue = $state<string>("");

  let divisionIsSorting = $state(false);

  let positionToAlter: number | null = $state(null);
  let divisionToAlter: number | null = $state(null);

  //FOR ASSIGN DIALOG
  let assignDialog = $state(false);
  let assignDialogId: null | number = $state(null);

  // Delete Dialogs
  let postionDelDialog = $state(false);
  let divisionDelDialog = $state(false);

  let isFiltered = $state(false);

  async function openDivisionDialogFromPosition() {
    positionDialog = false;
    await tick();
    openFromPosition = true;
    divisionDialog = true;
  }

  function addDivision(division: Division) {
    divisions = [...divisions, division];
    _origDivision = divisions;
  }

  function addPosition(position: Position) {
    positions = [...positions, { ...position, assignee: "" }];
    _origPositions = positions;
  }

  function filterPosition(value: string) {
    const key = Number(value);

    if (key === 4) {
      positions = _origPositions;
      return;
    }

    positions = _origPositions.filter((p) => p.position_type === key);
  }

  function filterDivision(value: string) {
    const key = Number(value) as number | typeof NaN;

    if (!key) {
      divisions = _origDivision;
      divisionFilterKey = null;
      return;
    }
    divisionFilterKey = key;
    divisions = _origDivision.filter((d) => d.division_pk === key);
  }

  /** This must be use to set the position when initializing */
  function setPosition(positionsData: Position[], employees: Employee[]) {
    positions = positionsData.map((p) => {
      const emp = employees.find((e) => e.employee_pk === p.employee_fk);
      const assignee = emp
        ? formatFullName({
            lastName: emp.lastname,
            firstName: emp.firstname,
            middleName: emp.middlename,
            nameExtension: emp.extension,
          })
        : "";
      return { ...p, assignee };
    });
    _origPositions = positions;
  }

  /** This must be use to set the division when initializing, and must set again where there is a divison deleted to update the list and order*/
  function setDivisions(divisionData: Division[]) {
    divisions = divisionData;
    _origDivision = divisionData;
  }

  function updateAssignee(
    positionId: number,
    employeeId: number | null,
    fullname?: string
  ) {
    positions = positions.map((p) => {
      if (p.position_pk === positionId) {
        return {
          ...p,
          employee_fk: employeeId,
          assignee: employeeId ? fullname || "" : "",
        };
      }
      return p;
    });

    _origPositions = positions;
  }

  function updatePosition(
    position_pk: number,
    position: Omit<Position, "position_pk" | "employee_fk">
  ) {
    positions = positions.map((p) => {
      if (p.position_pk === position_pk) return { ...p, ...position };
      return p;
    });

    _origPositions = positions;
  }

  function updateDivisionTitle(id: number, title: string) {
    divisions = divisions.map((d) => {
      return d.division_pk === id ? { ...d, division_title: title } : d;
    });
  }

  function deletePosition(id: number) {
    positions = positions.filter((p) => p.position_pk !== id);
    _origPositions = positions;
  }

  function resetFilters() {
    filterPosition("4");
    filterDivision("all");
    setPositionType(5);
  }

  function getEmployeePosition(id: number) {
    return _origPositions.find((p) => p.employee_fk === id);
  }

  function getTitle(employeeId: number) {
    return _origPositions.find((p) => p.employee_fk === employeeId)
      ?.position_title;
  }

  /** Ignoring second param will set the assignee name to empty */
  function setAssignee(employeeId: number, assignee = "") {
    positions = positions.map((p) => {
      if (p.employee_fk === employeeId) {
        return { ...p, assignee };
      }
      return p;
    });
  }

  function setPositionType(key: PositionKey | 5) {
    if (key === 5) {
      isFiltered = false;
      positions = _origPositions;
      return;
    }
    isFiltered = true;
    positions = _origPositions.filter((p) => p.position_type === key);
  }

  function getDivision(
    division_pk: number,
    through: "division_pk" | "employee_fk" = "division_pk"
  ) {
    if (through === "employee_fk") {
      const division_fk = _origPositions.find(
        (p) => p.employee_fk === division_pk
      )?.division_fk;

      if (!division_fk) return;

      return _origDivision.find(
        (d) => d.division_pk === division_fk
      ) as Division;
    }
    return _origDivision.find((d) => d.division_pk === division_pk) as Division;
  }

  return {
    get divisions() {
      return divisions;
    },
    get positions() {
      return positions;
    },
    get positionDialog() {
      return positionDialog;
    },
    get divisionDialog() {
      return divisionDialog;
    },
    /** If the division dialog is open from position dialog */
    get openFromPosition() {
      return openFromPosition;
    },
    get origPositions() {
      return _origPositions;
    },
    get origDivision() {
      return _origDivision;
    },
    get divisionFilterKey() {
      return divisionFilterKey;
    },
    get searchValue() {
      return searchValue;
    },
    get assignDialog() {
      return assignDialog;
    },
    /** Employee ID to assign to an employee */
    get assignDialogId() {
      return assignDialogId;
    },
    get selectedPositionId() {
      return selectedPositionId;
    },
    get divisionIsSorting() {
      return divisionIsSorting;
    },
    get positionToAlter() {
      return positionToAlter;
    },
    get divisionToAlter() {
      return divisionToAlter;
    },
    get postionDelDialog() {
      return postionDelDialog;
    },
    get divisionDelDialog() {
      return divisionDelDialog;
    },
    /**
     * Used filtering for
     * - position type
     */
    get isFiltered() {
      return isFiltered;
    },

    set divisions(value: Division[]) {
      divisions = value;
    },
    set positions(value: TblPositionColDef[]) {
      positions = value;
      _origPositions = value;
    },
    set openFromPosition(value: boolean) {
      openFromPosition = value;
    },
    set divisionDialog(value: boolean) {
      divisionDialog = value;
    },
    set positionDialog(value: boolean) {
      positionDialog = value;
    },
    set searchValue(value: string) {
      searchValue = value;
    },
    set assignDialog(assignDialogValue: boolean) {
      assignDialog = assignDialogValue;
    },
    set assignDialogId(assignDialogNameValue: number | null) {
      assignDialogId = assignDialogNameValue;
    },
    set selectedPositionId(id: number | null) {
      selectedPositionId = id;
    },
    set divisionIsSorting(value: boolean) {
      divisionIsSorting = value;
    },
    set positionToAlter(value: number | null) {
      positionToAlter = value;
    },
    set divisionToAlter(value: number | null) {
      divisionToAlter = value;
    },
    set postionDelDialog(value: boolean) {
      postionDelDialog = value;
    },
    set divisionDelDialog(value: boolean) {
      divisionDelDialog = value;
    },
    set isFiltered(value: boolean) {
      isFiltered = value;
    },

    openDivisionDialogFromPosition,
    addDivision,
    addPosition,

    getEmployeePosition,
    getDivision,
    getTitle,

    setPosition,
    setDivisions,
    setAssignee,
    setPositionType,

    filterPosition,
    filterDivision,

    updateAssignee,
    updatePosition,
    updateDivisionTitle,

    deletePosition,
    resetFilters,
  };
}

export type PositionDivisionContext = ReturnType<typeof createPostionContext>;

export function setPositionDivisionContext() {
  return setContext(EMPLOYEE_CONTEXT_KEY, createPostionContext());
}

export function getPositionDivisionContext() {
  return getContext(EMPLOYEE_CONTEXT_KEY) as PositionDivisionContext;
}

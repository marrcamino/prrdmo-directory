import type { EmployeeStatusTypeKey, PositionKey } from "$lib/ts/constant";
import { getContext, setContext, tick } from "svelte";

const EMPLOYEE_CONTEXT_KEY = Symbol("employeeContextKey");

function createEmployeeContext() {
  /** This store the original array, usefull when reverting data after filtering */
  let _origEmployees: Employee[] = $state([]);

  let infoSheet = $state(false);
  let alterDialog = $state(false);
  let alterProfile = $state(false);
  let idToAlter: number | null = null;
  let imageToPreview: string | null = $state(null);
  let imageToPreviewDialog = $state(false);
  let searchValue = $state("");

  let employees: Employee[] = $state([]);

  async function init() {
    const res = await fetch(`${BASE_URL}/api/employee`);

    if (res.ok) {
      employees = (await res.json()) as Employee[];
      _origEmployees = $state.snapshot(employees);
      return;
    }
    console.error("Failed to fetch employees");
  }

  function setEmployeeStatus(
    key: EmployeeStatusTypeKey,
    positions: Position[]
  ) {
    if (key === "all") {
      employees = _origEmployees;
      return;
    }
    const assignedEmployeeIds = new Set(
      positions
        .filter((pos) => pos.employee_fk !== undefined)
        .map((pos) => pos.employee_fk as number)
    );
    employees = _origEmployees.filter((emp) =>
      key === "inactive"
        ? !assignedEmployeeIds.has(emp.employee_pk)
        : assignedEmployeeIds.has(emp.employee_pk)
    );
  }

  function setEmployeeType(key: PositionKey | 5, positions: Position[]) {
    if (key === 5) {
      const filteredPositions = new Set(
        positions
          .filter((p) => p.employee_fk)
          .map((p) => p.employee_fk as number)
      );

      employees = _origEmployees.filter((e) =>
        filteredPositions.has(e.employee_pk)
      );
      return;
    }

    const filteredPositions = new Set(
      positions
        .filter((p) => p.employee_fk && p.position_type === key)
        .map((p) => p.employee_fk as number)
    );

    employees = _origEmployees.filter((e) =>
      filteredPositions.has(e.employee_pk)
    );
  }

  function add(employee: Employee) {
    employees = [employee, ...employees];
    tick().then(() => (_origEmployees = [..._origEmployees, employee]));
  }

  function remove(id: number) {
    employees = employees.filter((e) => e.employee_pk !== id);

    _origEmployees = _origEmployees.filter((e) => e.employee_pk !== id);
  }

  function getEmployee(employeeId?: number) {
    if (!employeeId && !idToAlter) return undefined;
    return employees.find((e) => e.employee_pk === (employeeId || idToAlter));
  }

  function updateEmployee(employee: Employee) {
    employees = employees.map((e) => {
      if (e.employee_pk !== employee.employee_pk) return e;
      return { ...employee, profile: e.profile };
    });
    _origEmployees = _origEmployees.map((e) => {
      if (e.employee_pk !== employee.employee_pk) return e;
      return { ...employee, profile: e.profile };
    });
  }

  function updateProfile(id: number, profilePath: string) {
    employees = employees.map((e) => {
      if (e.employee_pk !== id) return e;
      return { ...e, profile: profilePath };
    });
    _origEmployees = $state.snapshot(employees);
  }

  function checkDuplicateEmployee(
    lname: string,
    fname: string,
    mname?: string,
    extension?: string
  ) {
    const normalize = (val?: string | null) => (val ?? "").toLowerCase().trim();

    // normalize all inputs
    lname = normalize(lname);
    fname = normalize(fname);
    mname = normalize(mname);
    extension = normalize(extension);

    if (!lname || !fname) return false;

    // look for any employee with the same last name
    const duplicateByLname = $state.snapshot(
      _origEmployees.find((e) => normalize(e.lastname) === lname)
    );

    if (!duplicateByLname) return false;

    // compare all fields normalized
    const sameFirst = normalize(duplicateByLname.firstname) === fname;
    const sameMiddle = normalize(duplicateByLname.middlename) === mname;
    const sameExt = normalize(duplicateByLname.extension) === extension;

    return sameFirst && sameMiddle && sameExt;
  }

  return {
    /** Info Sheet Open State */
    get infoSheet() {
      return infoSheet;
    },
    /** Dialog sheet state for Add or Update employee's Info */
    get alterDialog() {
      return alterDialog;
    },
    /** ID For Delete or Update */
    get idToAlter() {
      return idToAlter;
    },
    get employees() {
      return employees;
    },
    get origEmployees() {
      return _origEmployees;
    },
    /** Open state for Updating or removing profile */
    get alterProfile() {
      return alterProfile;
    },
    /** Image URl to preview in dialog */
    get imageToPreview() {
      return imageToPreview;
    },
    /** Open state for image preview dialog */
    get imageToPreviewDialog() {
      return imageToPreviewDialog;
    },
    get searchValue() {
      return searchValue;
    },

    set alterProfile(value: boolean) {
      alterProfile = value;
    },
    set infoSheet(value: boolean) {
      infoSheet = value;
    },
    set alterDialog(value: boolean) {
      alterDialog = value;
    },
    set idToAlter(value: number | null) {
      idToAlter = value;
    },
    set employees(values: Employee[]) {
      employees = values;
    },
    set imageToPreview(value: string | null) {
      imageToPreview = value;
    },
    set imageToPreviewDialog(value: boolean) {
      imageToPreviewDialog = value;
    },
    set searchValue(value: string) {
      searchValue = value;
    },

    init,
    add,
    remove,
    getEmployee,
    updateEmployee,
    updateProfile,
    setEmployeeStatus,
    setEmployeeType,
    checkDuplicateEmployee,
  };
}

export type EmployeeContext = ReturnType<typeof createEmployeeContext>;

export function setEmployeeContext() {
  return setContext(EMPLOYEE_CONTEXT_KEY, createEmployeeContext());
}

export function getEmployeeContext() {
  return getContext(EMPLOYEE_CONTEXT_KEY) as EmployeeContext;
}

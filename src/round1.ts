/* eslint-disable @typescript-eslint/no-explicit-any */
type Department = { name: string };
type Employee = { id: number; name: string; department: Department };

// sample record
const employee: Employee = {
  id: 1,
  name: "Andrew",
  department: { name: "energy" },
};

// 1.shallow vs deep clone
// shallow
const shallow = { ...employee };
shallow.name = "Lucas";
console.log("E1/top:", employee.name, "|", shallow.name);

shallow.department.name = "vehicle";
console.log("E1/nested:", employee.department.name);

// deep
const deep =
  typeof structuredClone === "function"
    ? structuredClone(employee)
    : JSON.parse(JSON.stringify(employee));

deep.department.name = "finance";
console.log("E1/deep:", employee.department.name, "|", deep.department.name);

// 2. dedupe employees by id (keep the first one) and sort by id asc
const employees: (Employee | null)[] = [
  { id: 1, name: "Andrew", department: { name: "energy" } },
  { id: 2, name: "Lucas", department: { name: "energy" } },
  { id: 1, name: "Andrew", department: { name: "energy" } },
  { id: 3, name: "Seven", department: { name: "vehicle" } },
];

function dedupe(arr: (Employee | null)[] | null): Employee[] {
  if (!arr) return [];
  const firstById = new Map<number, Employee>();
  for (const item of arr) {
    if (!item) continue;
    if (!firstById.has(item.id)) firstById.set(item.id, item);
  }
  return [...firstById.values()].sort((a, b) => a.id - b.id);
}

console.log("E2:", dedupe(employees));

// 3. mask sensitive keys with stars of the same length
const allowedClient = { id: 1, password: "123", secret: "abcd" };
const sensitiveKeys = ["password", "secret"];

const stars = (v: unknown) => "*".repeat(String(v ?? "").length);

function maskData<T extends Record<string, any>>(obj: T, keys: string[]): T {
  const out: any = { ...obj };
  for (const k of keys) if (k in out) out[k] = stars(out[k]);
  return out as T;
}

console.log("E3:", maskData(allowedClient, sensitiveKeys));

// 4.
function getAllowedClient() {
  return Promise.resolve(allowedClient);
}
function getSensitiveKeys() {
  return Promise.resolve(sensitiveKeys);
}

async function fetchAndMask(
  masker: <T extends Record<string, any>>(obj: T, keys: string[]) => T
) {
  const [client, keys] = await Promise.all([
    getAllowedClient(),
    getSensitiveKeys(),
  ]);
  return masker(client, keys);
}

fetchAndMask(maskData).then((res) => console.log("E4:", res));

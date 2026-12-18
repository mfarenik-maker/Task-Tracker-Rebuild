import { Customer } from '../types';

export const PRIMARY_PROGRAM_TRACKS = [
  'First Year',
  'Fall Continuous',
  'Winter Continuous',
] as const;

export type PrimaryProgramTrack = (typeof PRIMARY_PROGRAM_TRACKS)[number];
export type SidebarProgramGroupKey = PrimaryProgramTrack | 'Other';

export interface CustomerProgramGroup {
  key: SidebarProgramGroupKey;
  label: SidebarProgramGroupKey;
  customers: Customer[];
}

export function getCustomerProgramGroup(program: string): SidebarProgramGroupKey {
  if ((PRIMARY_PROGRAM_TRACKS as readonly string[]).includes(program)) {
    return program as PrimaryProgramTrack;
  }
  return 'Other';
}

/**
 * Groups active customers into the three standard program tracks
 * ("First Year", "Fall Continuous", "Winter Continuous") in fixed order,
 * with sites sorted alphabetically inside each group.
 *
 * - Always includes all three standard tracks, even when count is 0.
 * - Excludes non-active (e.g., archived) customers.
 * - Adds a fourth "Other" group ONLY if at least one active customer
 *   has a program that is not one of the three standard tracks.
 */
export function groupCustomersByProgramTrack(
  customers: Customer[]
): CustomerProgramGroup[] {
  const buckets: Record<SidebarProgramGroupKey, Customer[]> = {
    'First Year': [],
    'Fall Continuous': [],
    'Winter Continuous': [],
    Other: [],
  };

  for (const customer of customers) {
    if (customer.status !== 'active') continue;
    const groupKey = getCustomerProgramGroup(customer.program);
    buckets[groupKey].push(customer);
  }

  const sortAlphabetically = (list: Customer[]) =>
    list.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));

  const groups: CustomerProgramGroup[] = PRIMARY_PROGRAM_TRACKS.map(track => ({
    key: track,
    label: track,
    customers: sortAlphabetically(buckets[track]),
  }));

  if (buckets.Other.length > 0) {
    groups.push({
      key: 'Other',
      label: 'Other',
      customers: sortAlphabetically(buckets.Other),
    });
  }

  return groups;
}

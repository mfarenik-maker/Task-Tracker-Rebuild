import { describe, it, expect } from 'vitest';
import { Customer } from '../types';
import {
  groupCustomersByProgramTrack,
  getCustomerProgramGroup,
  PRIMARY_PROGRAM_TRACKS,
} from './customerGrouping';

const makeCustomer = (overrides: Partial<Customer>): Customer => ({
  id: overrides.id ?? 'c-1',
  name: overrides.name ?? 'Sample Site',
  siteAddress: '100 Industrial Way',
  program: overrides.program ?? 'First Year',
  status: overrides.status ?? 'active',
  kwhBaseload: 1000000,
  thermsBaseload: 50000,
  kwhGoal: 50000,
  thermsGoal: 2500,
  description: '',
  mvMethod: 'Energy Model',
  tools: {},
  createdAt: '2026-01-01',
  updatedAt: '2026-01-01',
});

describe('customerGrouping - Sidebar program track grouping', () => {
  it('maps the three standard tracks directly and unknown tracks to Other', () => {
    expect(getCustomerProgramGroup('First Year')).toBe('First Year');
    expect(getCustomerProgramGroup('Fall Continuous')).toBe('Fall Continuous');
    expect(getCustomerProgramGroup('Winter Continuous')).toBe('Winter Continuous');
    expect(getCustomerProgramGroup('Summer Cohort')).toBe('Other');
    expect(getCustomerProgramGroup('')).toBe('Other');
  });

  it('always returns the three standard tracks even when empty, and omits Other when unused', () => {
    const groups = groupCustomersByProgramTrack([]);
    expect(groups.map(g => g.label)).toEqual([...PRIMARY_PROGRAM_TRACKS]);
    expect(groups.every(g => g.customers.length === 0)).toBe(true);
  });

  it('groups active sites by track, sorts alphabetically, and excludes archived sites', () => {
    const customers: Customer[] = [
      makeCustomer({ id: 'c1', name: 'Zeta Cold Storage', program: 'First Year' }),
      makeCustomer({ id: 'c2', name: 'Alpha Paper Mill', program: 'First Year' }),
      makeCustomer({ id: 'c3', name: 'Cascade Timber', program: 'Fall Continuous' }),
      makeCustomer({ id: 'c4', name: 'Archived Plant', program: 'Winter Continuous', status: 'archived' }),
    ];

    const groups = groupCustomersByProgramTrack(customers);
    expect(groups.map(g => g.label)).toEqual([
      'First Year',
      'Fall Continuous',
      'Winter Continuous',
    ]);

    expect(groups[0].customers.map(c => c.name)).toEqual([
      'Alpha Paper Mill',
      'Zeta Cold Storage',
    ]);
    expect(groups[1].customers.map(c => c.name)).toEqual(['Cascade Timber']);
    expect(groups[2].customers).toEqual([]);
  });

  it('adds an Other group when an active customer has an unknown program track', () => {
    const customers: Customer[] = [
      makeCustomer({ id: 'c1', name: 'Normal Site', program: 'First Year' }),
      makeCustomer({ id: 'c2', name: 'Custom Track Plant', program: 'Spring Pilot 2026' }),
      makeCustomer({ id: 'c3', name: 'Another Custom Site', program: 'Custom Legacy' }),
      makeCustomer({ id: 'c4', name: 'Archived Unknown', program: 'Retired Track', status: 'archived' }),
    ];

    const groups = groupCustomersByProgramTrack(customers);
    expect(groups.map(g => g.label)).toEqual([
      'First Year',
      'Fall Continuous',
      'Winter Continuous',
      'Other',
    ]);

    const otherGroup = groups.find(g => g.label === 'Other');
    expect(otherGroup?.customers.map(c => c.name)).toEqual([
      'Another Custom Site',
      'Custom Track Plant',
    ]);
  });

  it('omits Other if the only unknown-track customer is archived', () => {
    const customers: Customer[] = [
      makeCustomer({ id: 'c1', name: 'Archived Unknown', program: 'Legacy Pilot', status: 'archived' }),
    ];

    const groups = groupCustomersByProgramTrack(customers);
    expect(groups.map(g => g.label)).toEqual([...PRIMARY_PROGRAM_TRACKS]);
  });
});

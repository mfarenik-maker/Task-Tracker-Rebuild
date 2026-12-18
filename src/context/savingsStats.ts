import { Customer, Project } from '../types';

export interface CustomerSavingsStats {
  estimatedKwh: number;
  estimatedTherms: number;
  weightedKwh: number;
  weightedTherms: number;
  verifiedKwh: number;
  verifiedTherms: number;
  kwhGoalPercent: number;
  thermsGoalPercent: number;
  kwhBaseloadPercent: number;
  thermsBaseloadPercent: number;
}

export interface GlobalSavingsStats {
  totalCustomers: number;
  activeCustomers: number;
  archivedCustomers: number;
  totalKwhBaseload: number;
  totalThermsBaseload: number;
  totalKwhGoal: number;
  totalThermsGoal: number;
  totalEstimatedKwh: number;
  totalEstimatedTherms: number;
  totalWeightedKwh: number;
  totalWeightedTherms: number;
  totalVerifiedKwh: number;
  totalVerifiedTherms: number;
  overallKwhGoalPercent: number;
  overallThermsGoalPercent: number;
}

export function calculateCustomerSavingsStats(
  customerId: string,
  customers: Customer[],
  projects: Project[]
): CustomerSavingsStats {
  const cust = customers.find(c => c.id === customerId);
  const siteProjects = projects.filter(p => p.customerId === customerId);

  let estimatedKwh = 0;
  let estimatedTherms = 0;
  let weightedKwh = 0;
  let weightedTherms = 0;
  let verifiedKwh = 0;
  let verifiedTherms = 0;

  siteProjects.forEach(p => {
    const kwh = Number(p.kwhSavingsEstimated) || 0;
    const therms = Number(p.thermsSavingsEstimated) || 0;
    const prob = (Number(p.probability) || 0) / 100;

    estimatedKwh += kwh;
    estimatedTherms += therms;
    weightedKwh += Math.round(kwh * prob);
    weightedTherms += Math.round(therms * prob);

    if (p.status === 'verified' || p.status === 'completed') {
      verifiedKwh += Number(p.verifiedSavingsKwh) || kwh;
      verifiedTherms += Number(p.verifiedSavingsTherms) || therms;
    }
  });

  const kwhGoal = cust?.kwhGoal || 1;
  const thermsGoal = cust?.thermsGoal || 1;
  const kwhBase = cust?.kwhBaseload || 1;
  const thermsBase = cust?.thermsBaseload || 1;

  return {
    estimatedKwh,
    estimatedTherms,
    weightedKwh,
    weightedTherms,
    verifiedKwh,
    verifiedTherms,
    kwhGoalPercent: Math.round((estimatedKwh / kwhGoal) * 100),
    thermsGoalPercent: Math.round((estimatedTherms / thermsGoal) * 100),
    kwhBaseloadPercent: Number(((estimatedKwh / kwhBase) * 100).toFixed(2)),
    thermsBaseloadPercent: Number(((estimatedTherms / thermsBase) * 100).toFixed(2)),
  };
}

export function calculateGlobalSavingsStats(
  customers: Customer[],
  projects: Project[]
): GlobalSavingsStats {
  const active = customers.filter(c => c.status === 'active');
  const archived = customers.filter(c => c.status === 'archived');

  let totalKwhBaseload = 0;
  let totalThermsBaseload = 0;
  let totalKwhGoal = 0;
  let totalThermsGoal = 0;

  active.forEach(c => {
    totalKwhBaseload += c.kwhBaseload || 0;
    totalThermsBaseload += c.thermsBaseload || 0;
    totalKwhGoal += c.kwhGoal || 0;
    totalThermsGoal += c.thermsGoal || 0;
  });

  let totalEstimatedKwh = 0;
  let totalEstimatedTherms = 0;
  let totalWeightedKwh = 0;
  let totalWeightedTherms = 0;
  let totalVerifiedKwh = 0;
  let totalVerifiedTherms = 0;

  const activeCustomerIds = new Set(active.map(c => c.id));
  const activeProjects = projects.filter(p => activeCustomerIds.has(p.customerId));

  activeProjects.forEach(p => {
    const kwh = Number(p.kwhSavingsEstimated) || 0;
    const therms = Number(p.thermsSavingsEstimated) || 0;
    const prob = (Number(p.probability) || 0) / 100;

    totalEstimatedKwh += kwh;
    totalEstimatedTherms += therms;
    totalWeightedKwh += Math.round(kwh * prob);
    totalWeightedTherms += Math.round(therms * prob);

    if (p.status === 'verified' || p.status === 'completed') {
      totalVerifiedKwh += Number(p.verifiedSavingsKwh) || kwh;
      totalVerifiedTherms += Number(p.verifiedSavingsTherms) || therms;
    }
  });

  return {
    totalCustomers: customers.length,
    activeCustomers: active.length,
    archivedCustomers: archived.length,
    totalKwhBaseload,
    totalThermsBaseload,
    totalKwhGoal,
    totalThermsGoal,
    totalEstimatedKwh,
    totalEstimatedTherms,
    totalWeightedKwh,
    totalWeightedTherms,
    totalVerifiedKwh,
    totalVerifiedTherms,
    overallKwhGoalPercent:
      totalKwhGoal > 0 ? Math.round((totalEstimatedKwh / totalKwhGoal) * 100) : 0,
    overallThermsGoalPercent:
      totalThermsGoal > 0 ? Math.round((totalEstimatedTherms / totalThermsGoal) * 100) : 0,
  };
}

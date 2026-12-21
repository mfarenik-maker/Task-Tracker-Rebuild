import ExcelJS from 'exceljs';
import { toLocalDateString } from './localDate';
import { Customer, Project } from '../types';
import { stripFormatting } from './richText';

/**
 * Format category code into readable English name
 */
export const formatCategory = (cat: string): string => {
  switch (cat) {
    case 'lighting':
      return 'Lighting & Controls';
    case 'compressed_air':
      return 'Compressed Air Systems';
    case 'hvac_refrigeration':
      return 'HVAC & Industrial Refrigeration';
    case 'motors_drives':
      return 'Motors, Fans, Pumps & VFDs';
    case 'process_heat':
      return 'Process Heat & Steam Optimization';
    case 'operational_setpoint':
      return 'Operational & Setpoint Scheduling';
    case 'behavioral':
      return 'Behavioral & Operational Engagement';
    default:
      return 'Other Process Measures';
  }
};

/**
 * Format project status into readable uppercase title
 */
export const formatStatus = (st: string): string => {
  return st.charAt(0).toUpperCase() + st.slice(1).replace('_', ' ');
};

/**
 * Export projects for a single customer to a professional Excel workbook
 */
export const exportCustomerProjectsToExcel = async (
  customer: Customer,
  projects: Project[]
): Promise<void> => {
  const siteProjects = projects.filter(p => p.customerId === customer.id);
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'SEM Coach Sidekick';
  workbook.lastModifiedBy = 'SEM Coach Sidekick';
  workbook.created = new Date();
  workbook.modified = new Date();

  // 1. Projects Register Sheet
  const wsProjects = workbook.addWorksheet('Opportunities Register');

  wsProjects.columns = [
    { header: 'Item #', key: 'itemNum', width: 8 },
    { header: 'Project Opportunity Name', key: 'name', width: 36 },
    { header: 'Category', key: 'category', width: 28 },
    { header: 'Status', key: 'status', width: 15 },
    { header: 'Est. Electric Savings (kWh/yr)', key: 'kwh', width: 24 },
    { header: 'Est. Gas Savings (therms/yr)', key: 'therms', width: 22 },
    { header: 'Est. Total Energy (MMBtu/yr)', key: 'mmbtu', width: 22 },
    { header: 'Completion Probability', key: 'prob', width: 18 },
    { header: 'Probability-Weighted kWh', key: 'wKwh', width: 22 },
    { header: 'Probability-Weighted Therms', key: 'wTherms', width: 24 },
    { header: 'Verified kWh', key: 'vKwh', width: 16 },
    { header: 'Verified Therms', key: 'vTherms', width: 16 },
    { header: 'Estimated Implementation Cost ($)', key: 'cost', width: 26 },
    { header: 'Assigned Owner', key: 'owner', width: 22 },
    { header: 'Target Due Date', key: 'dueDate', width: 16 },
    { header: 'Technical Notes & Scope', key: 'notes', width: 45 },
    { header: 'Last Updated', key: 'updatedAt', width: 16 },
  ];

  // Header row styling
  const headerRow = wsProjects.getRow(1);
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF0A192F' },
  };

  siteProjects.forEach((p, idx) => {
    const kwh = Number(p.kwhSavingsEstimated) || 0;
    const therms = Number(p.thermsSavingsEstimated) || 0;
    const prob = (Number(p.probability) || 0) / 100;
    const mmbtu = Math.round((kwh * 0.003412 + therms * 0.1) * 10) / 10;
    const weightedKwh = Math.round(kwh * prob);
    const weightedTherms = Math.round(therms * prob);

    wsProjects.addRow({
      itemNum: idx + 1,
      name: p.name,
      category: formatCategory(p.category),
      status: formatStatus(p.status),
      kwh,
      therms,
      mmbtu,
      prob: `${p.probability}%`,
      wKwh: weightedKwh,
      wTherms: weightedTherms,
      vKwh: p.verifiedSavingsKwh || 0,
      vTherms: p.verifiedSavingsTherms || 0,
      cost: p.costEstimated || 0,
      owner: p.owner,
      dueDate: p.dueDate,
      notes: stripFormatting(p.notes),
      updatedAt: p.updatedAt || toLocalDateString(),
    });
  });

  // 2. Site Overview Sheet
  let totalKwh = 0;
  let totalTherms = 0;
  let totalWeightedKwh = 0;
  let totalWeightedTherms = 0;
  let totalVerifiedKwh = 0;
  let totalVerifiedTherms = 0;
  let totalCost = 0;

  siteProjects.forEach(p => {
    const kwh = Number(p.kwhSavingsEstimated) || 0;
    const therms = Number(p.thermsSavingsEstimated) || 0;
    const prob = (Number(p.probability) || 0) / 100;
    totalKwh += kwh;
    totalTherms += therms;
    totalWeightedKwh += Math.round(kwh * prob);
    totalWeightedTherms += Math.round(therms * prob);
    if (p.status === 'verified' || p.status === 'completed') {
      totalVerifiedKwh += Number(p.verifiedSavingsKwh) || kwh;
      totalVerifiedTherms += Number(p.verifiedSavingsTherms) || therms;
    }
    totalCost += Number(p.costEstimated) || 0;
  });

  const wsSummary = workbook.addWorksheet('Site & Baseload Summary');
  wsSummary.columns = [
    { header: 'Metric', key: 'metric', width: 38 },
    { header: 'Value', key: 'value', width: 45 },
  ];

  const sumHeader = wsSummary.getRow(1);
  sumHeader.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  sumHeader.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF0A192F' },
  };

  const summaryData = [
    { metric: 'Site Name', value: customer.name },
    { metric: 'Physical Address', value: customer.siteAddress },
    { metric: 'SEM Program Cohort', value: customer.program },
    { metric: 'Annual Electric Baseload (kWh/yr)', value: customer.kwhBaseload },
    { metric: 'Annual Electric Savings Goal (kWh/yr)', value: customer.kwhGoal },
    { metric: 'Annual Natural Gas Baseload (therms/yr)', value: customer.thermsBaseload },
    { metric: 'Annual Natural Gas Savings Goal (therms/yr)', value: customer.thermsGoal },
    { metric: 'Measurement & Verification (M&V) Method', value: customer.mvMethod },
    { metric: 'M&V Model Specification', value: customer.mvNotes || 'Standard IPMVP weather/production regression' },
    { metric: 'Total Energy Projects Identified', value: siteProjects.length },
    { metric: 'Pipeline Total kWh Savings', value: totalKwh },
    { metric: 'Pipeline Weighted kWh Savings', value: totalWeightedKwh },
    { metric: 'Verified Electric Savings (kWh)', value: totalVerifiedKwh },
    { metric: 'Pipeline Total Therms Savings', value: totalTherms },
    { metric: 'Pipeline Weighted Therms Savings', value: totalWeightedTherms },
    { metric: 'Verified Gas Savings (therms)', value: totalVerifiedTherms },
    { metric: 'Total Estimated Capital Cost ($)', value: totalCost },
    { metric: 'Report Generated At', value: new Date().toLocaleString() },
  ];

  summaryData.forEach(row => wsSummary.addRow(row));

  // Trigger Download via writeBuffer
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const sanitizedName = customer.name.replace(/[^a-zA-Z0-9_-]/g, '_');
  const dateStr = toLocalDateString();
  a.download = `SEM_Projects_${sanitizedName}_${dateStr}.xlsx`;
  a.click();
  URL.revokeObjectURL(url);
};

/**
 * Export all portfolio projects across all customers to Excel
 */
export const exportAllPortfolioProjectsToExcel = async (
  customers: Customer[],
  projects: Project[]
): Promise<void> => {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'SEM Coach Sidekick';
  workbook.lastModifiedBy = 'SEM Coach Sidekick';
  workbook.created = new Date();
  workbook.modified = new Date();

  // 1. All Projects Register
  const wsAllProjects = workbook.addWorksheet('All Projects Register');

  wsAllProjects.columns = [
    { header: 'Project #', key: 'num', width: 10 },
    { header: 'Site Name', key: 'siteName', width: 30 },
    { header: 'Cohort Program', key: 'program', width: 18 },
    { header: 'Site Address', key: 'address', width: 30 },
    { header: 'Project Opportunity Name', key: 'name', width: 36 },
    { header: 'Category', key: 'category', width: 28 },
    { header: 'Status', key: 'status', width: 15 },
    { header: 'Est. Electric Savings (kWh/yr)', key: 'kwh', width: 24 },
    { header: 'Est. Gas Savings (therms/yr)', key: 'therms', width: 22 },
    { header: 'Est. Total Energy (MMBtu/yr)', key: 'mmbtu', width: 22 },
    { header: 'Completion Probability', key: 'prob', width: 18 },
    { header: 'Probability-Weighted kWh', key: 'wKwh', width: 22 },
    { header: 'Probability-Weighted Therms', key: 'wTherms', width: 24 },
    { header: 'Verified kWh', key: 'vKwh', width: 16 },
    { header: 'Verified Therms', key: 'vTherms', width: 16 },
    { header: 'Estimated Cost ($)', key: 'cost', width: 18 },
    { header: 'Assigned Owner', key: 'owner', width: 22 },
    { header: 'Target Due Date', key: 'dueDate', width: 16 },
    { header: 'Technical Notes', key: 'notes', width: 45 },
    { header: 'Last Updated', key: 'updatedAt', width: 16 },
  ];

  const headerRow = wsAllProjects.getRow(1);
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF0A192F' },
  };

  projects.forEach((p, idx) => {
    const cust = customers.find(c => c.id === p.customerId);
    const kwh = Number(p.kwhSavingsEstimated) || 0;
    const therms = Number(p.thermsSavingsEstimated) || 0;
    const prob = (Number(p.probability) || 0) / 100;
    const mmbtu = Math.round((kwh * 0.003412 + therms * 0.1) * 10) / 10;
    const weightedKwh = Math.round(kwh * prob);
    const weightedTherms = Math.round(therms * prob);

    wsAllProjects.addRow({
      num: idx + 1,
      siteName: cust ? cust.name : 'Unknown Site',
      program: cust ? cust.program : 'N/A',
      address: cust ? cust.siteAddress : 'N/A',
      name: p.name,
      category: formatCategory(p.category),
      status: formatStatus(p.status),
      kwh,
      therms,
      mmbtu,
      prob: `${p.probability}%`,
      wKwh: weightedKwh,
      wTherms: weightedTherms,
      vKwh: p.verifiedSavingsKwh || 0,
      vTherms: p.verifiedSavingsTherms || 0,
      cost: p.costEstimated || 0,
      owner: p.owner,
      dueDate: p.dueDate,
      notes: stripFormatting(p.notes),
      updatedAt: p.updatedAt || '',
    });
  });

  // 2. Cohort Sites Rollup Summary Sheet
  const wsRollup = workbook.addWorksheet('Site Rollup Summary');
  wsRollup.columns = [
    { header: 'Site Name', key: 'name', width: 30 },
    { header: 'Program Cohort', key: 'program', width: 18 },
    { header: 'Status', key: 'status', width: 12 },
    { header: 'Baseload kWh', key: 'kwhBase', width: 18 },
    { header: 'kWh Goal', key: 'kwhGoal', width: 16 },
    { header: 'Baseload Therms', key: 'thBase', width: 18 },
    { header: 'Therms Goal', key: 'thGoal', width: 16 },
    { header: 'Projects Count', key: 'count', width: 14 },
    { header: 'Pipeline kWh', key: 'pipeKwh', width: 18 },
    { header: 'Weighted kWh', key: 'wKwh', width: 18 },
    { header: 'Verified kWh', key: 'vKwh', width: 18 },
    { header: 'Electric Goal Achieved (%)', key: 'kwhGoalPct', width: 22 },
    { header: 'Pipeline Therms', key: 'pipeTh', width: 18 },
    { header: 'Weighted Therms', key: 'wTh', width: 18 },
    { header: 'Verified Therms', key: 'vTh', width: 18 },
    { header: 'Gas Goal Achieved (%)', key: 'thGoalPct', width: 22 },
    { header: 'M&V Method', key: 'mv', width: 24 },
  ];

  const rollupHeader = wsRollup.getRow(1);
  rollupHeader.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  rollupHeader.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF0A192F' },
  };

  customers.forEach(c => {
    const siteProjs = projects.filter(p => p.customerId === c.id);
    let kwhSum = 0;
    let thermsSum = 0;
    let weightedKwhSum = 0;
    let weightedThermsSum = 0;
    let verifiedKwhSum = 0;
    let verifiedThermsSum = 0;

    siteProjs.forEach(p => {
      const kwh = Number(p.kwhSavingsEstimated) || 0;
      const th = Number(p.thermsSavingsEstimated) || 0;
      const prob = (Number(p.probability) || 0) / 100;
      kwhSum += kwh;
      thermsSum += th;
      weightedKwhSum += Math.round(kwh * prob);
      weightedThermsSum += Math.round(th * prob);
      if (p.status === 'verified' || p.status === 'completed') {
        verifiedKwhSum += Number(p.verifiedSavingsKwh) || kwh;
        verifiedThermsSum += Number(p.verifiedSavingsTherms) || th;
      }
    });

    wsRollup.addRow({
      name: c.name,
      program: c.program,
      status: c.status,
      kwhBase: c.kwhBaseload,
      kwhGoal: c.kwhGoal,
      thBase: c.thermsBaseload,
      thGoal: c.thermsGoal,
      count: siteProjs.length,
      pipeKwh: kwhSum,
      wKwh: weightedKwhSum,
      vKwh: verifiedKwhSum,
      kwhGoalPct: c.kwhGoal > 0 ? `${Math.round((kwhSum / c.kwhGoal) * 100)}%` : '0%',
      pipeTh: thermsSum,
      wTh: weightedThermsSum,
      vTh: verifiedThermsSum,
      thGoalPct: c.thermsGoal > 0 ? `${Math.round((thermsSum / c.thermsGoal) * 100)}%` : '0%',
      mv: c.mvMethod,
    });
  });

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const dateStr = toLocalDateString();
  a.download = `SEM_Portfolio_All_Projects_${dateStr}.xlsx`;
  a.click();
  URL.revokeObjectURL(url);
};

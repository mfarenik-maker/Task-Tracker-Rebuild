import { jsPDF } from 'jspdf';
import { Customer, EnergyTeamMember, normalizeMvMethod } from '../types';
import { formatDisplayDate, formatPhoneNumber } from './dateAndPhoneUtils';
import { stripFormatting } from './richText';

export interface CustomerPdfExportOptions {
  customer: Customer;
  teamMembers: EnergyTeamMember[];
  stats?: {
    estimatedKwh: number;
    estimatedTherms: number;
    weightedKwh: number;
    weightedTherms: number;
    verifiedKwh: number;
    verifiedTherms: number;
    kwhGoalPercent: number;
    thermsGoalPercent: number;
  };
  coachProfile?: {
    name: string;
    role: string;
    title?: string;
    email: string;
  };
}

/**
 * Generates and downloads a clean, publication-ready one-page PDF briefing for a customer.
 * Designed specifically for handoffs, coach transitions, and executive stakeholder reviews.
 */
export const exportCustomerInfoPdf = ({
  customer,
  teamMembers,
  stats,
  coachProfile,
}: CustomerPdfExportOptions): void => {
  // Initialize Letter portrait PDF (215.9mm x 279.4mm)
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'letter',
    compress: true,
  });

  const pageWidth = 215.9;
  const pageHeight = 279.4;
  const marginX = 14;
  const contentWidth = pageWidth - marginX * 2; // 187.9 mm

  // Color Palette Constants
  const cNavy = [15, 23, 42]; // #0f172a (Primary Slate)
  const cAccent = [217, 119, 6]; // #d97706 (Amber)
  const cAccentDark = [180, 83, 9];
  const cMuted = [100, 116, 139]; // #64748b
  const cDarkText = [30, 41, 59]; // #1e293b
  const cLightBg = [248, 250, 252]; // #f8fafc
  const cBorder = [226, 232, 240]; // #e2e8f0
  const cCardBg = [255, 255, 255];
  const cTagBg = [241, 245, 249];

  let currentY = 12;

  // 1. Top Decorative Accent Strip
  doc.setFillColor(cAccent[0], cAccent[1], cAccent[2]);
  doc.rect(marginX, currentY, contentWidth, 2.5, 'F');
  currentY += 6;

  // 2. Document Kicker & Category
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(cAccentDark[0], cAccentDark[1], cAccentDark[2]);
  doc.text('SEM COACH PRO  |  FACILITY FACEPLATE & COACHING HANDOFF BRIEFING', marginX, currentY);

  const todayStr = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(cMuted[0], cMuted[1], cMuted[2]);
  doc.text(`Generated: ${todayStr}`, pageWidth - marginX, currentY, { align: 'right' });
  currentY += 6;

  // 3. Customer Title & Core Metadata Banner
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(cNavy[0], cNavy[1], cNavy[2]);
  doc.text(customer.name, marginX, currentY);
  currentY += 5.5;

  // Metadata Subtitle (Address, Program Track, Status, Enrolled)
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(cDarkText[0], cDarkText[1], cDarkText[2]);
  const metaText = `Facility: ${customer.siteAddress}   |   Program Track: ${customer.program}   |   Status: Active Participant   |   Enrolled: ${formatDisplayDate(customer.createdAt)}`;
  doc.text(metaText, marginX, currentY);
  currentY += 4.5;

  // Coach author line
  if (coachProfile) {
    doc.setFontSize(7.5);
    doc.setTextColor(cMuted[0], cMuted[1], cMuted[2]);
    const coachStr = `Assigned Energy Coach: ${coachProfile.name} (${coachProfile.title || coachProfile.role})  •  Contact: ${coachProfile.email}`;
    doc.text(coachStr, marginX, currentY);
    currentY += 4.5;
  }

  // Thin separator line
  doc.setDrawColor(cBorder[0], cBorder[1], cBorder[2]);
  doc.setLineWidth(0.3);
  doc.line(marginX, currentY, pageWidth - marginX, currentY);
  currentY += 4;

  // 4. Section: Baseloads & Savings Goals (2 Equal Columns)
  const colWidth = (contentWidth - 4) / 2;
  const colHeight = 31;

  // === ELECTRIC CARD ===
  doc.setFillColor(cLightBg[0], cLightBg[1], cLightBg[2]);
  doc.roundedRect(marginX, currentY, colWidth, colHeight, 1.5, 1.5, 'F');
  doc.setDrawColor(cBorder[0], cBorder[1], cBorder[2]);
  doc.roundedRect(marginX, currentY, colWidth, colHeight, 1.5, 1.5, 'S');

  // Electric Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(cAccentDark[0], cAccentDark[1], cAccentDark[2]);
  doc.text('ELECTRIC BASELOAD & REDUCTION GOAL', marginX + 3.5, currentY + 5);

  // Electric Baseload
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(cNavy[0], cNavy[1], cNavy[2]);
  const kwhM = (customer.kwhBaseload / 1000000).toFixed(2);
  doc.text(`${kwhM}M kWh/yr`, marginX + 3.5, currentY + 12);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(cMuted[0], cMuted[1], cMuted[2]);
  doc.text(`Annual Consumption: ${customer.kwhBaseload.toLocaleString()} kWh`, marginX + 3.5, currentY + 16.5);

  // Goal & Verified Stats
  const kwhGoalStr = `${(customer.kwhGoal / 1000).toFixed(0)}k kWh/yr (${((customer.kwhGoal / customer.kwhBaseload) * 100).toFixed(1)}%)`;
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(cNavy[0], cNavy[1], cNavy[2]);
  doc.text(`Target Goal:`, marginX + 3.5, currentY + 22);
  doc.setFont('helvetica', 'normal');
  doc.text(kwhGoalStr, marginX + 23, currentY + 22);

  if (stats) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(cDarkText[0], cDarkText[1], cDarkText[2]);
    const estKwhStr = `Est. Pipeline: ${(stats.estimatedKwh / 1000).toFixed(0)}k kWh (${stats.kwhGoalPercent}%)   |   Verified: ${(stats.verifiedKwh / 1000).toFixed(0)}k kWh`;
    doc.text(estKwhStr, marginX + 3.5, currentY + 27);
  }

  // === NATURAL GAS CARD ===
  const rightColX = marginX + colWidth + 4;
  doc.setFillColor(cLightBg[0], cLightBg[1], cLightBg[2]);
  doc.roundedRect(rightColX, currentY, colWidth, colHeight, 1.5, 1.5, 'F');
  doc.setDrawColor(cBorder[0], cBorder[1], cBorder[2]);
  doc.roundedRect(rightColX, currentY, colWidth, colHeight, 1.5, 1.5, 'S');

  // Gas Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(234, 88, 12); // #ea580c (Orange)
  doc.text('NATURAL GAS BASELOAD & REDUCTION GOAL', rightColX + 3.5, currentY + 5);

  // Gas Baseload
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(cNavy[0], cNavy[1], cNavy[2]);
  doc.text(`${customer.thermsBaseload.toLocaleString()} therms/yr`, rightColX + 3.5, currentY + 12);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(cMuted[0], cMuted[1], cMuted[2]);
  doc.text(`Annual Natural Gas Baseload`, rightColX + 3.5, currentY + 16.5);

  // Gas Goal & Verified Stats
  const thermsGoalStr = `${customer.thermsGoal.toLocaleString()} th/yr (${((customer.thermsGoal / customer.thermsBaseload) * 100).toFixed(1)}%)`;
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(cNavy[0], cNavy[1], cNavy[2]);
  doc.text(`Target Goal:`, rightColX + 3.5, currentY + 22);
  doc.setFont('helvetica', 'normal');
  doc.text(thermsGoalStr, rightColX + 23, currentY + 22);

  if (stats) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(cDarkText[0], cDarkText[1], cDarkText[2]);
    const estThermsStr = `Est. Pipeline: ${stats.estimatedTherms.toLocaleString()} th (${stats.thermsGoalPercent}%)   |   Verified: ${stats.verifiedTherms.toLocaleString()} th`;
    doc.text(estThermsStr, rightColX + 3.5, currentY + 27);
  }

  currentY += colHeight + 4;

  // 5. Section: M&V Savings Methodology & Plant Operations Profile
  const midHeight = 35;
  const leftMidWidth = 75;
  const rightMidWidth = contentWidth - leftMidWidth - 4;

  // Box 1: M&V Method
  doc.setFillColor(cLightBg[0], cLightBg[1], cLightBg[2]);
  doc.roundedRect(marginX, currentY, leftMidWidth, midHeight, 1.5, 1.5, 'F');
  doc.setDrawColor(cBorder[0], cBorder[1], cBorder[2]);
  doc.roundedRect(marginX, currentY, leftMidWidth, midHeight, 1.5, 1.5, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(cNavy[0], cNavy[1], cNavy[2]);
  doc.text('M&V SAVINGS TRACKING METHOD', marginX + 3.5, currentY + 5);

  const mvMethodName = normalizeMvMethod(customer.mvMethod);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(cAccentDark[0], cAccentDark[1], cAccentDark[2]);
  doc.text(mvMethodName, marginX + 3.5, currentY + 11.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(cMuted[0], cMuted[1], cMuted[2]);
  let mvDescription = 'Top-down statistical regression model based on utility interval meter data.';
  if (mvMethodName === 'Project-Based Calcs') {
    mvDescription = 'Bottom-up engineering calculation approach tracking individual energy efficiency opportunities.';
  } else if (mvMethodName === 'Combination') {
    mvDescription = 'Hybrid protocol combining whole-facility regression modeling with project-specific engineering calcs.';
  }
  const splitMvDesc = doc.splitTextToSize(mvDescription, leftMidWidth - 7);
  doc.text(splitMvDesc, marginX + 3.5, currentY + 16.5);

  if (customer.mvNotes) {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(cNavy[0], cNavy[1], cNavy[2]);
    doc.text('Coach M&V Notes:', marginX + 3.5, currentY + 25.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(cDarkText[0], cDarkText[1], cDarkText[2]);
    const splitNotes = doc.splitTextToSize(customer.mvNotes, leftMidWidth - 7);
    doc.text(splitNotes.slice(0, 2), marginX + 3.5, currentY + 29.5);
  }

  // Box 2: Facility Process & Operational Notes
  const rightMidX = marginX + leftMidWidth + 4;
  doc.setFillColor(cLightBg[0], cLightBg[1], cLightBg[2]);
  doc.roundedRect(rightMidX, currentY, rightMidWidth, midHeight, 1.5, 1.5, 'F');
  doc.setDrawColor(cBorder[0], cBorder[1], cBorder[2]);
  doc.roundedRect(rightMidX, currentY, rightMidWidth, midHeight, 1.5, 1.5, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(cNavy[0], cNavy[1], cNavy[2]);
  doc.text('FACILITY & OPERATIONAL PROCESS PROFILE', rightMidX + 3.5, currentY + 5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(cDarkText[0], cDarkText[1], cDarkText[2]);
  const facilityProfileText =
    stripFormatting(customer.description) ||
    'Standard manufacturing and industrial operations profile. Baseline equipment includes compressed air systems, process chillers, rooftop HVAC units, and motor drive trains.';
  const splitProfile = doc.splitTextToSize(facilityProfileText, rightMidWidth - 7);
  doc.text(splitProfile.slice(0, 5), rightMidX + 3.5, currentY + 11.5);

  currentY += midHeight + 4;

  // 6. Section: Connected SEM Collaboration & Telemetry Tools
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(cNavy[0], cNavy[1], cNavy[2]);
  doc.text('CONNECTED SEM PLATFORMS & COLLABORATION TOOLS', marginX, currentY + 3.5);
  currentY += 5.5;

  const toolCols = 4;
  const toolColWidth = (contentWidth - 9) / toolCols;
  const toolCardHeight = 16;

  // Tool 1: SharePoint Folder
  doc.setFillColor(cLightBg[0], cLightBg[1], cLightBg[2]);
  doc.roundedRect(marginX, currentY, toolColWidth, toolCardHeight, 1, 1, 'F');
  doc.setDrawColor(cBorder[0], cBorder[1], cBorder[2]);
  doc.roundedRect(marginX, currentY, toolColWidth, toolCardHeight, 1, 1, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(cNavy[0], cNavy[1], cNavy[2]);
  doc.text('SharePoint Repository', marginX + 3, currentY + 4.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(customer.tools.sharepoint ? cDarkText[0] : cMuted[0], customer.tools.sharepoint ? cDarkText[1] : cMuted[1], customer.tools.sharepoint ? cDarkText[2] : cMuted[2]);
  const spText = customer.tools.sharepoint || 'Not configured in faceplate';
  doc.text(doc.splitTextToSize(spText, toolColWidth - 6).slice(0, 2), marginX + 3, currentY + 9);

  // Tool 2: Mural Board
  const tool2X = marginX + toolColWidth + 3;
  doc.setFillColor(cLightBg[0], cLightBg[1], cLightBg[2]);
  doc.roundedRect(tool2X, currentY, toolColWidth, toolCardHeight, 1, 1, 'F');
  doc.setDrawColor(cBorder[0], cBorder[1], cBorder[2]);
  doc.roundedRect(tool2X, currentY, toolColWidth, toolCardHeight, 1, 1, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(cNavy[0], cNavy[1], cNavy[2]);
  doc.text('Mural Board', tool2X + 3, currentY + 4.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(customer.tools.mural ? cDarkText[0] : cMuted[0], customer.tools.mural ? cDarkText[1] : cMuted[1], customer.tools.mural ? cDarkText[2] : cMuted[2]);
  const muralText = customer.tools.mural || 'Not configured in faceplate';
  doc.text(doc.splitTextToSize(muralText, toolColWidth - 6).slice(0, 2), tool2X + 3, currentY + 9);

  // Tool 3: Gazebo Platform
  const tool3X = marginX + (toolColWidth + 3) * 2;
  doc.setFillColor(cLightBg[0], cLightBg[1], cLightBg[2]);
  doc.roundedRect(tool3X, currentY, toolColWidth, toolCardHeight, 1, 1, 'F');
  doc.setDrawColor(cBorder[0], cBorder[1], cBorder[2]);
  doc.roundedRect(tool3X, currentY, toolColWidth, toolCardHeight, 1, 1, 'S');

  const gazeboUrl = customer.tools.gazebo || 'Not configured in faceplate';
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(cNavy[0], cNavy[1], cNavy[2]);
  doc.text('Gazebo Platform', tool3X + 3, currentY + 4.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(customer.tools.gazebo ? cDarkText[0] : cMuted[0], customer.tools.gazebo ? cDarkText[1] : cMuted[1], customer.tools.gazebo ? cDarkText[2] : cMuted[2]);
  doc.text(doc.splitTextToSize(gazeboUrl, toolColWidth - 6).slice(0, 2), tool3X + 3, currentY + 9);

  // Tool 4: Filesharing Link
  const tool4X = marginX + (toolColWidth + 3) * 3;
  doc.setFillColor(cLightBg[0], cLightBg[1], cLightBg[2]);
  doc.roundedRect(tool4X, currentY, toolColWidth, toolCardHeight, 1, 1, 'F');
  doc.setDrawColor(cBorder[0], cBorder[1], cBorder[2]);
  doc.roundedRect(tool4X, currentY, toolColWidth, toolCardHeight, 1, 1, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(cNavy[0], cNavy[1], cNavy[2]);
  doc.text('Filesharing Link', tool4X + 3, currentY + 4.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  const fsUrl = customer.tools.fileShare || 'Not configured in faceplate';
  doc.setTextColor(customer.tools.fileShare ? cDarkText[0] : cMuted[0], customer.tools.fileShare ? cDarkText[1] : cMuted[1], customer.tools.fileShare ? cDarkText[2] : cMuted[2]);
  doc.text(doc.splitTextToSize(fsUrl, toolColWidth - 6).slice(0, 2), tool4X + 3, currentY + 9);

  currentY += toolCardHeight + 3;

  // Tool 5: Custom Tool (if configured)
  if (customer.tools.customUrl || customer.tools.customName) {
    const customHeight = 8.5;
    doc.setFillColor(cLightBg[0], cLightBg[1], cLightBg[2]);
    doc.roundedRect(marginX, currentY, contentWidth, customHeight, 1, 1, 'F');
    doc.setDrawColor(cBorder[0], cBorder[1], cBorder[2]);
    doc.roundedRect(marginX, currentY, contentWidth, customHeight, 1, 1, 'S');

    const customLabel = `${customer.tools.customName || 'Custom Telemetry'}:`;
    const customUrlText = customer.tools.customUrl || 'Not configured in faceplate';

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(cNavy[0], cNavy[1], cNavy[2]);
    doc.text(customLabel, marginX + 3, currentY + 5.5);

    const labelWidth = doc.getTextWidth(customLabel);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    doc.setTextColor(customer.tools.customUrl ? cDarkText[0] : cMuted[0], customer.tools.customUrl ? cDarkText[1] : cMuted[1], customer.tools.customUrl ? cDarkText[2] : cMuted[2]);
    const customLines = doc.splitTextToSize(customUrlText, contentWidth - labelWidth - 9);
    doc.text(customLines[0] || '', marginX + 5 + labelWidth, currentY + 5.5);

    currentY += customHeight + 2.5;
  } else {
    currentY += 2;
  }

  // 7. Section: Customer Energy Team & Contact Table
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(cNavy[0], cNavy[1], cNavy[2]);
  doc.text(`SITE ENERGY TEAM & STAKEHOLDER DIRECTORY (${teamMembers.length} MEMBERS)`, marginX, currentY + 3.5);
  currentY += 5.5;

  // Table Column Definitions
  // Total width: 187.9 mm
  const colName = 42;
  const colRole = 40;
  const colAffil = 28;
  const colEmail = 45;
  const colPhone = 32.9;

  // Table Header Row
  doc.setFillColor(cNavy[0], cNavy[1], cNavy[2]);
  doc.rect(marginX, currentY, contentWidth, 6, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(255, 255, 255);

  let headerX = marginX + 2.5;
  doc.text('NAME', headerX, currentY + 4.2);
  headerX += colName;
  doc.text('ORGANIZATIONAL ROLE', headerX, currentY + 4.2);
  headerX += colRole;
  doc.text('AFFILIATION', headerX, currentY + 4.2);
  headerX += colAffil;
  doc.text('EMAIL ADDRESS', headerX, currentY + 4.2);
  headerX += colEmail;
  doc.text('PHONE / NOTES', headerX, currentY + 4.2);

  currentY += 6;

  // Table Data Rows
  if (teamMembers.length === 0) {
    doc.setFillColor(cLightBg[0], cLightBg[1], cLightBg[2]);
    doc.rect(marginX, currentY, contentWidth, 10, 'F');
    doc.setDrawColor(cBorder[0], cBorder[1], cBorder[2]);
    doc.rect(marginX, currentY, contentWidth, 10, 'S');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(cMuted[0], cMuted[1], cMuted[2]);
    doc.text('No energy team members or delivery contacts logged yet.', marginX + 3, currentY + 6.5);
    currentY += 10;
  } else {
    // Sort team members: Internal coaches first or champions
    const sortedMembers = [...teamMembers].sort((a, b) => {
      if (a.isInternal && !b.isInternal) return 1;
      if (!a.isInternal && b.isInternal) return -1;
      return a.name.localeCompare(b.name);
    });

    // Fit rows into available height (max ~7-9 rows on 1-page)
    const rowHeight = 7;
    const maxRows = 10;
    const displayMembers = sortedMembers.slice(0, maxRows);

    displayMembers.forEach((member, idx) => {
      const isEven = idx % 2 === 0;
      doc.setFillColor(isEven ? 255 : cLightBg[0], isEven ? 255 : cLightBg[1], isEven ? 255 : cLightBg[2]);
      doc.rect(marginX, currentY, contentWidth, rowHeight, 'F');

      doc.setDrawColor(cBorder[0], cBorder[1], cBorder[2]);
      doc.setLineWidth(0.15);
      doc.line(marginX, currentY + rowHeight, marginX + contentWidth, currentY + rowHeight);

      let rowX = marginX + 2.5;

      // Name
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(cNavy[0], cNavy[1], cNavy[2]);
      doc.text(doc.splitTextToSize(member.name, colName - 3)[0] || '', rowX, currentY + 4.8);
      rowX += colName;

      // Role
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(cDarkText[0], cDarkText[1], cDarkText[2]);
      doc.text(doc.splitTextToSize(member.role, colRole - 3)[0] || '', rowX, currentY + 4.8);
      rowX += colRole;

      // Affiliation
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6.5);
      if (member.isInternal) {
        doc.setTextColor(cAccentDark[0], cAccentDark[1], cAccentDark[2]);
        doc.text('SEM Coach Lead', rowX, currentY + 4.8);
      } else {
        doc.setTextColor(37, 99, 235); // Blue
        doc.text('Facility Team', rowX, currentY + 4.8);
      }
      rowX += colAffil;

      // Email
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(cDarkText[0], cDarkText[1], cDarkText[2]);
      doc.text(doc.splitTextToSize(member.email, colEmail - 3)[0] || '', rowX, currentY + 4.8);
      rowX += colEmail;

      // Phone / Notes
      const phoneOrNotes = (member.phone ? formatPhoneNumber(member.phone) : '') || stripFormatting(member.notes) || '—';
      doc.text(doc.splitTextToSize(phoneOrNotes, colPhone - 3)[0] || '', rowX, currentY + 4.8);

      currentY += rowHeight;
    });

    if (sortedMembers.length > maxRows) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(6.5);
      doc.setTextColor(cMuted[0], cMuted[1], cMuted[2]);
      doc.text(`+ ${sortedMembers.length - maxRows} additional team members recorded in master directory`, marginX + 3, currentY + 4);
      currentY += 6;
    }
  }

  // 8. Footer (Fixed at bottom of page)
  const footerY = pageHeight - 9;
  doc.setDrawColor(cBorder[0], cBorder[1], cBorder[2]);
  doc.setLineWidth(0.25);
  doc.line(marginX, footerY - 2.5, pageWidth - marginX, footerY - 2.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(cMuted[0], cMuted[1], cMuted[2]);
  doc.text('CONFIDENTIAL — Internal SEM Energy Coaching & Facility Handoff Document. Contains proprietary industrial metrics.', marginX, footerY);

  doc.setFont('helvetica', 'bold');
  doc.text('Page 1 of 1  •  SEM Coach Sidekick', pageWidth - marginX, footerY, { align: 'right' });

  // 9. Save PDF to disk
  const sanitizedName = customer.name.replace(/[^a-zA-Z0-9_-]/g, '_');
  doc.save(`${sanitizedName}-SEM-Faceplate-Briefing.pdf`);
};

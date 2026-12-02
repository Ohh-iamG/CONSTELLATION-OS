import type { 
  AggregatedStream, 
  Stage1Report, 
} from './industrialReportStage1'; 
 
export type SiteProfile = { 
  siteId: string; 
  siteName: string; 
  country: string; 
  region: string; 
  operationalStatus: 'ACTIVE' | 'MAINTENANCE' | 'OFFLINE'; 
  complianceScore: number; 
  carbonIndex: number; 
  energyEfficiencyRating: 'A' | 'B' | 'C' | 'D' | 'F'; 
}; 
 
export type Stage2Report = { 
  reportId: string; 
  stage: 'STAGE_2'; 
  generatedAt: string; 
  siteProfiles: SiteProfile[]; 
  systemHealthScore: number; 
  complianceAvg: number; 
  carbonTotal: number; 
  flaggedSites: string[]; 
  recommendations: string[]; 
}; 
 
export function scoreCompliance(streams: AggregatedStream[]): number { 
  if (streams.length === 0) return 100; 
 
  const totalRecords = streams.reduce((sum, s) => sum + s.totalRecords, 0); 
  const totalAnomalies = streams.reduce((sum, s) => sum + s.anomalyCount, 0); 
 
  if (totalRecords === 0) return 100; 
 
  const anomalyRatio = totalAnomalies / totalRecords; 
  const rawScore = 100 * (1 - anomalyRatio * 2); 
  const score = Math.max(0, Math.min(100, Math.round(rawScore))); 
  return score; 
} 
 
export function buildStage2Report( 
  stage1: Stage1Report, 
  sites: SiteProfile[], 
): Stage2Report { 
  const complianceAvg = 
    sites.length > 0 
      ? sites.reduce((sum, s) => sum + s.complianceScore, 0) / sites.length 
      : 100; 
 
  const carbonStream = stage1.streams.find((s) => s.streamId === 'CARBON'); 
  const carbonTotal = 
    carbonStream != null ? carbonStream.avgValue * carbonStream.totalRecords : 0; 
 
  const streamComplianceScore = scoreCompliance(stage1.streams); 
  const systemHealthScore = Math.round( 
    complianceAvg * 0.6 + streamComplianceScore * 0.4, 
  ); 
 
  const flaggedSites = sites 
    .filter((s) => s.complianceScore < 60) 
    .map((s) => s.siteId); 
 
  const recommendations: string[] = []; 
 
  if (systemHealthScore < 70) { 
    recommendations.push( 
      'System health is below 70 — prioritize root-cause analysis across high-anomaly streams.', 
    ); 
  } else { 
    recommendations.push( 
      'System health is stable — maintain current monitoring cadence and verify calibration quarterly.', 
    ); 
  } 
 
  if (carbonTotal > 500) { 
    recommendations.push( 
      'Carbon emissions are elevated — evaluate energy mix, process efficiency, and potential abatement projects.', 
    ); 
  } else { 
    recommendations.push( 
      'Carbon emissions are within expected bounds — continue tracking intensity per unit output.', 
    ); 
  } 
 
  if (flaggedSites.length > 0) { 
    recommendations.push( 
      `Sites flagged for low compliance (<60): ${flaggedSites.join( 
        ', ', 
      )}. Deploy targeted compliance and training programs.`, 
    ); 
  } else { 
    recommendations.push( 
      'No sites are currently below compliance threshold — maintain governance and audit cycles.', 
    ); 
  } 
 
  return { 
    reportId: `STAGE2-${Date.now()}`, 
    stage: 'STAGE_2', 
    generatedAt: new Date().toISOString(), 
    siteProfiles: sites, 
    systemHealthScore, 
    complianceAvg: Math.round(complianceAvg), 
    carbonTotal, 
    flaggedSites, 
    recommendations, 
  }; 
} 
 
export const MOCK_SITE_PROFILES: SiteProfile[] = [ 
  { 
    siteId: 'SITE-A', 
    siteName: 'Pilbara Processing Hub', 
    country: 'Australia', 
    region: 'WA — Pilbara', 
    operationalStatus: 'ACTIVE', 
    complianceScore: 82, 
    carbonIndex: 1.4, 
    energyEfficiencyRating: 'B', 
  }, 
  { 
    siteId: 'SITE-B', 
    siteName: 'Goldfields Operations Centre', 
    country: 'Australia', 
    region: 'WA — Goldfields', 
    operationalStatus: 'ACTIVE', 
    complianceScore: 58, 
    carbonIndex: 1.9, 
    energyEfficiencyRating: 'C', 
  }, 
  { 
    siteId: 'SITE-C', 
    siteName: 'Coastal Logistics Terminal', 
    country: 'Australia', 
    region: 'WA — Coastal', 
    operationalStatus: 'MAINTENANCE', 
    complianceScore: 65, 
    carbonIndex: 1.2, 
    energyEfficiencyRating: 'B', 
  }, 
  { 
    siteId: 'SITE-D', 
    siteName: 'Remote Exploration Camp', 
    country: 'Australia', 
    region: 'NT — Remote', 
    operationalStatus: 'OFFLINE', 
    complianceScore: 74, 
    carbonIndex: 0.9, 
    energyEfficiencyRating: 'A', 
  }, 
]; 

export enum ViewMode {
  CONTINENTAL = 'CONTINENTAL',
  COUNTRY = 'COUNTRY',
}

export enum IntelModule {
  POLITICS = 'POLITICS',
  CONFLICT = 'CONFLICT',
  FINANCE = 'FINANCE',
  CIVIL_SOCIETY = 'CIVIL_SOCIETY',
  INVESTMENTS = 'INVESTMENTS',
  PARLIAMENT = 'PARLIAMENT',
}

export interface CountryData {
  id: string;
  name: string;
  code: string;
  riskScore: number; // 0-100
  gdpGrowth: number;
  population: string;
  capital: string;
  conflictStatus: 'Stable' | 'Fragile' | 'Conflict' | 'Critical';
  politicalStability: 'Stable' | 'Moderate' | 'Unstable' | 'Collapsing';
  topExports: string[];
}

export interface Entity {
  id: string;
  name: string;
  type: 'PEP' | 'Company' | 'Rebel Group' | 'NGO' | 'Foreign State';
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  connections: number;
  lastActive: string;
}

export interface FinancialNode {
  id: string;
  label: string;
  group: number; // 1: Source, 2: Intermediary, 3: Destination
  value: number;
  type: 'Bank' | 'Shell' | 'Crypto' | 'Property' | 'Individual' | 'Company';
}

export interface FinancialLink {
  source: string;
  target: string;
  value: number;
  type: 'Wire' | 'Crypto' | 'Cash' | 'Asset Transfer';
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: Date | string; // Allow string for serialized dates
  isThinking?: boolean;
}

export interface LiveFeedItem {
  id: string;
  timestamp: string;
  category: IntelModule;
  text: string;
  severity: 'low' | 'medium' | 'high';
  country?: string;
}
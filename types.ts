export enum View {
  AUTH = 'AUTH',
  DASHBOARD = 'DASHBOARD',
  HPP = 'HPP',
  PRICING = 'PRICING',
  BEP = 'BEP',
  CHEF = 'CHEF',
  MENU_MAGIC = 'MENU_MAGIC',
  SUBSCRIPTION = 'SUBSCRIPTION'
}

export enum SubscriptionType {
  MONTHLY = 'monthly',
  YEARLY = 'yearly'
}

export interface User {
  id: string;
  username: string;
  email?: string;
  picture?: string;
  isPro: boolean;
  subscriptionType?: SubscriptionType;
  subscriptionExpiry?: string;
}

export interface Activity {
  id: number;
  itemName: string;
  activityType: 'HPP' | 'PRICING' | 'IDEA' | 'IMAGE';
  status: string;
  details: any;
  createdAt: string;
}

export interface BusinessIdea {
  name: string;
  description: string;
  estimatedHPP: string;
  sellingPrice: string;
  feasibility: string;
}

export type Language = 'ID' | 'EN' | 'DE' | 'AR' | 'RU' | 'JP' | 'PT';
export type Role = 'STAFF' | 'ADMIN';

export type Condition = 'NEW' | 'GOOD' | 'FAIR' | 'NEEDS_REPAIR';

export type ToolStatus = 'AVAILABLE' | 'CHECKED_OUT' | 'MAINTENANCE';

export type LoanStatus = 'ACTIVE' | 'RETURNED' | 'OVERDUE';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
  avatarUrl?: string;
  lastActive?: string;
}

export interface Tool {
  id: string;
  name: string;
  category: string;
  condition: Condition;
  status: ToolStatus;
  quantityTotal: number;
  quantityAvailable: number;
  sku?: string;
  description?: string;
  imageUrl?: string;
  serialNumber?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Loan {
  id: string;
  toolId: string;
  tool?: Tool;
  borrowerName: string;
  borrowerContact?: string;
  checkedOutById: string;
  checkedOutBy?: User;
  checkoutDate: string;
  dueDate: string;
  returnDate?: string | null;
  status: LoanStatus;
  notes?: string;
}

export interface DashboardStats {
  totalTools: number;
  checkedOutCount: number;
  overdueCount: number;
  availableCount: number;
  dueTodayCount: number;
  avgDurationDays: number;
}

export interface ActivityItem {
  id: string;
  type: 'CHECKOUT' | 'RETURN' | 'OVERDUE';
  toolName: string;
  userName: string;
  timestamp: string;
  status: 'ACTIVE' | 'RETURNED' | 'OVERDUE';
}

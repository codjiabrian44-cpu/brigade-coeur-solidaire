export interface SiteSettingsData {
  childrenSupported: number;
  actionsCompleted: number;
  activeVolunteers: number;
  officialDocsCount: number;
  mtnNumber: string;
  moovNumber?: string;
  celtiisNumber: string;
  officialEmail: string;
}

export interface ActionRecord {
  id: string;
  titleFr: string;
  summaryFr: string;
  storyFr: string;
  category: string;
  location: string;
  beneficiariesCount: number;
  goodsDistributedFr: string;
}

export interface DonationRecord {
  id: string;
  receiptNumber: string;
  donorName: string;
  donorEmail: string | null;
  donorPhone: string | null;
  donorLocation: string | null;
  type: string;
  amount: number;
  paymentMethod: string;
  inKindCategory: string | null;
  inKindDetails: string | null;
  status: string;
  createdAt: string;
}

export interface MemberWithContrib {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  memberType: string;
  pole: string | null;
  weeklyCommitment: boolean;
  totalPaid: number;
  weeksPaid: number;
  pendingContributions: { id: string; weekLabel: string; amount: number }[];
}

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  role: string;
  title: string | null;
  phone: string | null;
  active: boolean;
  createdAt?: string;
}

export interface ExpenseRecord {
  id: string;
  title: string;
  category: string;
  amount: number;
  beneficiary: string | null;
  receiptRef: string | null;
  status: string;
  recordedBy: string;
  approvedBy: string | null;
  notes: string | null;
  createdAt: string;
}

export interface InventoryRecord {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  location: string;
  updatedBy: string | null;
  updatedAt: string;
}

export interface PartnerOrgRecord {
  id: string;
  name: string;
  type: string;
  contactName: string | null;
  contactPhone: string | null;
  location: string | null;
  status: string;
  needs: string | null;
  notes: string | null;
  createdAt: string;
}

export interface InternalNoteRecord {
  id: string;
  title: string;
  category: string;
  content: string;
  authorName: string;
  authorRole: string;
  createdAt: string;
}

export interface OverviewData {
  session: { userId: string; email: string; name: string; role: string };
  settings: SiteSettingsData;
  stats: {
    totalCashDonated: number;
    totalWeeklyContributions: number;
    totalApprovedExpenses: number;
    netBalance: number;
    donationsCount: number;
    inKindPendingCount: number;
    volunteersCount: number;
    membersCount: number;
    actionsCount: number;
    articlesCount: number;
    eventsCount: number;
    partnersCount: number;
    inventoryCount: number;
    subscribersCount: number;
    unreadMessages: number;
  };
  donations: DonationRecord[];
  volunteers: {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    pole: string;
    skills: string;
    status: string;
    createdAt: string;
  }[];
  actions: ActionRecord[];
  articles: { id: string; titleFr: string; category: string; authorName: string; publishedAt?: string }[];
  events: { id: string; titleFr: string; date: string; location: string; _count: { registrations: number } }[];
  comments: { id: string; authorName: string; content: string; approved: boolean; article: { titleFr: string } }[];
  messages: { id: string; name: string; email: string; subject: string; message: string; createdAt: string }[];
  auditLogs: { id: string; userEmail: string; action: string; entity: string; details: string | null; createdAt: string }[];
  users: UserRecord[];
  sponsorships: { id: string; reference: string; sponsorName: string; sponsorEmail: string; program: string; monthlyAmount: number; status: string }[];
  members: MemberWithContrib[];
  expenses: ExpenseRecord[];
  inventory: InventoryRecord[];
  partners: PartnerOrgRecord[];
  notes: InternalNoteRecord[];
}

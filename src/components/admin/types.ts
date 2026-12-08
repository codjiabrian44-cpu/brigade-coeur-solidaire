export interface SiteSettingsData {
  childrenSupported: number;
  actionsCompleted: number;
  activeVolunteers: number;
  officialDocsCount: number;
  mtnNumber: string;
  moovNumber: string;
  celtiisNumber: string;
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

export interface OverviewData {
  session: { userId: string; email: string; name: string; role: string };
  settings: SiteSettingsData;
  stats: {
    totalCashDonated: number;
    totalWeeklyContributions: number;
    donationsCount: number;
    volunteersCount: number;
    membersCount: number;
    actionsCount: number;
    articlesCount: number;
    eventsCount: number;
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
  articles: { id: string; titleFr: string; category: string; authorName: string }[];
  events: { id: string; titleFr: string; date: string; location: string; _count: { registrations: number } }[];
  comments: { id: string; authorName: string; content: string; approved: boolean; article: { titleFr: string } }[];
  messages: { id: string; name: string; email: string; subject: string; message: string; createdAt: string }[];
  auditLogs: { id: string; userEmail: string; action: string; entity: string; details: string | null; createdAt: string }[];
  users: { id: string; name: string; email: string; role: string; active: boolean }[];
  sponsorships: { id: string; reference: string; sponsorName: string; sponsorEmail: string; program: string; monthlyAmount: number; status: string }[];
  members: MemberWithContrib[];
}

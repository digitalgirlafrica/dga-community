export interface Service {
  id: string; title: string; category: string; description: string | null; deliverables: string | null;
  minutes: number; remote: boolean; languages: string[];
  providerId: string; providerName: string; providerCountry: string | null;
  rating: number | null; completed: number;
}
export interface CommunityRequest {
  id: string; title: string; description: string; category: string; minutes: number; neededBy: string | null;
  requesterId: string; requesterName: string; requesterCountry: string | null; createdAt: string;
}
export interface Profile {
  id: string; displayName: string; country: string | null; timezone: string | null; bio: string | null;
  background: string | null; skills: string[]; interests: string[]; needs: string[]; onboarded: boolean; status: string; createdAt: string;
}
export interface Wallet { earned: number; spent: number; reserved: number; available: number }
export interface Exchange {
  id: string; title: string; scope: string | null; credits: number; status: ExchangeStatus;
  requesterId: string; providerId: string; initiatedBy: string; requesterName: string; providerName: string;
  createdAt: string; acceptedAt: string | null; deliveredAt: string | null; completedAt: string | null;
}
export type ExchangeStatus = "requested" | "accepted" | "delivered" | "completed" | "declined" | "cancelled" | "disputed";
export interface Message { id: string; senderId: string; body: string; createdAt: string }
export interface Txn { id: string; type: string; amount: number; description: string; createdAt: string; memberId: string }
export interface Notice { id: string; type: string; title: string; body: string | null; link: string | null; read: boolean; createdAt: string }

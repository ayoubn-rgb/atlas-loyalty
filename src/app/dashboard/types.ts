export type Business = {
  id: string;
  name: string;
  owner_email: string;
  logo_url: string | null;
  reward_description: string;
  stamps_required: number;
  created_at: string;
};

export type CustomerWithStamps = {
  id: string;
  name: string;
  phone: string;
  created_at: string;
  stampCount: number;
  hasReward: boolean;
};

export type LookupResult = {
  id: string;
  name: string;
  phone: string;
  stampCount: number;
  stampsRequired: number;
} | null;

export type CustomerDetails = {
  stamps: { id: string; created_at: string }[];
  rewards: { id: string; created_at: string; claimed_at: string | null }[];
  totalVisits: number;
};

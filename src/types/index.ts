export interface Service {
  id: string;
  title: string;
  category: string;
  hours: number;
  remote: boolean;
  description: string | null;
  providerName: string;
  providerCountry: string | null;
}

import type { PublicReceptionDay } from "@/lib/booking-availability";
import type { loadLandingContent, SiteSettingsView } from "@/lib/site-settings";

export type LandingService = {
  id: string;
  title: string;
  description: string | null;
  priceMin: number | null;
  priceMax: number | null;
  currencyLabel: string | null;
  imageKey: string | null;
};

export type LandingProfile = {
  name: string;
  gender: string | null;
  bio: string | null;
  photoKey: string | null;
};

export type LandingData = {
  settings: SiteSettingsView;
  content: Awaited<ReturnType<typeof loadLandingContent>>;
  profile: LandingProfile;
  services: LandingService[];
  reception: PublicReceptionDay[];
  /** Signed-in physician previewing their own site. */
  physicianView: boolean;
};

export const faNumber = (value: number) => value.toLocaleString("fa-IR");

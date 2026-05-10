export const SCHEMA_VERSION = 1;

export type SectionId = 'intro' | 'about' | 'tech' | 'contact';

export type SocialLink = {
  label: string;
  url: string;
};

export type CustomBadge = {
  label: string;
  imageUrl: string;
  targetUrl: string;
};

export type CatalogIcon = {
  type: 'catalog';
  slug: string;
  title: string;
  hex?: string;
};

export type CustomIcon = {
  type: 'custom';
  title: string;
  url: string;
};

export type SelectedIcon = CatalogIcon | CustomIcon;

export type ProfileConfig = {
  schemaVersion: number;
  name: string;
  tagline: string;
  about: string;
  location: string;
  website: string;
  username: string;
  socials: SocialLink[];
  customBadges: CustomBadge[];
  icons: SelectedIcon[];
  sections: {
    about: boolean;
    tech: boolean;
    contact: boolean;
  };
  sectionOrder: SectionId[];
};

export type TechIconEntry = {
  slug: string;
  title: string;
  file: string;
  sourcePath: string;
  hex?: string;
  lightHex?: string;
  darkHex?: string;
};

export type IconIndex = {
  source: string;
  version: string;
  generatedAt: string;
  count: number;
  icons: TechIconEntry[];
};

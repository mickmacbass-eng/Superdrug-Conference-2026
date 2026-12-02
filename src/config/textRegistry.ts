import { DEFAULT_BRAND_CONFIG, BrandConfig } from './brandConfig';
import {
  FEATURED_SPEAKERS,
  INITIAL_SESSIONS,
  Session,
  Speaker,
} from '../data/conferenceData';
import { TextOverridesMap } from '../services/firestoreService';

export type TextSectionId = 'header' | 'hub' | 'agenda' | 'speakers' | 'labels';

export interface TextFieldDefinition {
  key: string;
  section: TextSectionId;
  subGroupId?: string;
  subGroupTitle?: string;
  subGroupMeta?: string;
  label: string;
  defaultValue: string;
  multiline?: boolean;
  compactHalf?: boolean;
}

export interface TextSectionMeta {
  id: TextSectionId;
  title: string;
  shortTitle: string;
  description: string;
}

export const TEXT_SECTIONS: TextSectionMeta[] = [
  {
    id: 'header',
    title: 'Header & Event Info',
    shortTitle: 'Header',
    description: 'Brand wordmark, event title, date, venue details, and splash screen copy.',
  },
  {
    id: 'hub',
    title: 'Hub Hero, Notices & Quote',
    shortTitle: 'Hub & Notices',
    description: 'Welcome hero text, headline metrics, countdown labels, live notices, and leadership quote.',
  },
  {
    id: 'agenda',
    title: 'Running Order & Speakers',
    shortTitle: 'Agenda',
    description: 'All session start/end times, titles, stages, presenters, descriptions, and speaker lineups.',
  },
  {
    id: 'speakers',
    title: 'Featured Speakers Directory',
    shortTitle: 'Speakers',
    description: 'Keynote speaker profiles, roles, session titles, and biographies.',
  },
  {
    id: 'labels',
    title: 'Navigation & Section Headings',
    shortTitle: 'Labels',
    description: 'Tab labels, page titles, and key section headings across the attendee views.',
  },
];

const STATIC_TEXT_FIELDS: TextFieldDefinition[] = [
  // ---- HEADER & EVENT INFO ----
  {
    key: 'brand.name',
    section: 'header',
    subGroupId: 'header-brand',
    subGroupTitle: 'Brand & Conference Identity',
    label: 'Brand Name',
    defaultValue: DEFAULT_BRAND_CONFIG.name,
  },
  {
    key: 'brand.subTitle',
    section: 'header',
    subGroupId: 'header-brand',
    subGroupTitle: 'Brand & Conference Identity',
    label: 'Header Subtitle',
    defaultValue: DEFAULT_BRAND_CONFIG.subTitle,
  },
  {
    key: 'brand.eventName',
    section: 'header',
    subGroupId: 'header-brand',
    subGroupTitle: 'Brand & Conference Identity',
    label: 'Full Event Name',
    defaultValue: DEFAULT_BRAND_CONFIG.eventName,
  },
  {
    key: 'brand.tagline',
    section: 'header',
    subGroupId: 'header-brand',
    subGroupTitle: 'Brand & Conference Identity',
    label: 'Hero Headline / Tagline',
    defaultValue: DEFAULT_BRAND_CONFIG.tagline,
  },
  {
    key: 'brand.date',
    section: 'header',
    subGroupId: 'header-venue',
    subGroupTitle: 'Date & Venue Details',
    label: 'Full Event Date',
    defaultValue: DEFAULT_BRAND_CONFIG.date,
  },
  {
    key: 'brand.dateShort',
    section: 'header',
    subGroupId: 'header-venue',
    subGroupTitle: 'Date & Venue Details',
    label: 'Short Event Date',
    defaultValue: DEFAULT_BRAND_CONFIG.dateShort,
  },
  {
    key: 'brand.venue',
    section: 'header',
    subGroupId: 'header-venue',
    subGroupTitle: 'Date & Venue Details',
    label: 'Venue Name',
    defaultValue: DEFAULT_BRAND_CONFIG.venue,
  },
  {
    key: 'brand.venueAddress',
    section: 'header',
    subGroupId: 'header-venue',
    subGroupTitle: 'Date & Venue Details',
    label: 'Venue Street Address',
    defaultValue: DEFAULT_BRAND_CONFIG.venueAddress,
  },
  {
    key: 'splash.enterButton',
    section: 'header',
    subGroupId: 'header-splash',
    subGroupTitle: 'Welcome Splash Screen',
    label: 'Enter Button Label',
    defaultValue: 'Enter',
  },
  {
    key: 'splash.footerLabel',
    section: 'header',
    subGroupId: 'header-splash',
    subGroupTitle: 'Welcome Splash Screen',
    label: 'Splash Footer Text',
    defaultValue: 'Superdrug Supplier Conference 2026',
  },

  // ---- HUB HERO, COUNTDOWN, NOTICES & QUOTE ----
  {
    key: 'hub.portalBadge',
    section: 'hub',
    subGroupId: 'hub-hero',
    subGroupTitle: 'Hero Welcome Card',
    label: 'Top Eyebrow Label',
    defaultValue: 'Official Portal',
  },
  {
    key: 'hub.heroDescription',
    section: 'hub',
    subGroupId: 'hub-hero',
    subGroupTitle: 'Hero Welcome Card',
    label: 'Hero Description',
    defaultValue:
      'Uniting brand partners, healthcare innovators, and retail leadership to accelerate high street volume and customer loyalty.',
    multiline: true,
  },
  {
    key: 'hub.kpi1Value',
    section: 'hub',
    subGroupId: 'hub-hero',
    subGroupTitle: 'Hero Welcome Card',
    label: 'KPI 1 Value',
    defaultValue: '350+',
    compactHalf: true,
  },
  {
    key: 'hub.kpi1Label',
    section: 'hub',
    subGroupId: 'hub-hero',
    subGroupTitle: 'Hero Welcome Card',
    label: 'KPI 1 Label',
    defaultValue: 'Brand Partners',
    compactHalf: true,
  },
  {
    key: 'hub.kpi2Value',
    section: 'hub',
    subGroupId: 'hub-hero',
    subGroupTitle: 'Hero Welcome Card',
    label: 'KPI 2 Value',
    defaultValue: '9',
    compactHalf: true,
  },
  {
    key: 'hub.kpi2Label',
    section: 'hub',
    subGroupId: 'hub-hero',
    subGroupTitle: 'Hero Welcome Card',
    label: 'KPI 2 Label',
    defaultValue: 'Stage Sessions',
    compactHalf: true,
  },
  {
    key: 'hub.kpi3Value',
    section: 'hub',
    subGroupId: 'hub-hero',
    subGroupTitle: 'Hero Welcome Card',
    label: 'KPI 3 Value',
    defaultValue: '15 Oct',
    compactHalf: true,
  },
  {
    key: 'hub.kpi3Label',
    section: 'hub',
    subGroupId: 'hub-hero',
    subGroupTitle: 'Hero Welcome Card',
    label: 'KPI 3 Label',
    defaultValue: 'The Brewery',
    compactHalf: true,
  },
  {
    key: 'hub.countdownTitle',
    section: 'hub',
    subGroupId: 'hub-countdown',
    subGroupTitle: 'Countdown & Spotlight',
    label: 'Countdown Heading',
    defaultValue: 'Countdown to Doors Open',
  },
  {
    key: 'hub.countdownTimeLabel',
    section: 'hub',
    subGroupId: 'hub-countdown',
    subGroupTitle: 'Countdown & Spotlight',
    label: 'Countdown Date / Time Label',
    defaultValue: '15 Oct · 08:30 BST',
  },
  {
    key: 'hub.countdownFooter',
    section: 'hub',
    subGroupId: 'hub-countdown',
    subGroupTitle: 'Countdown & Spotlight',
    label: 'Countdown Footer Label',
    defaultValue: 'Registration & Morning Coffee',
  },
  {
    key: 'hub.liveBadge',
    section: 'hub',
    subGroupId: 'hub-countdown',
    subGroupTitle: 'Countdown & Spotlight',
    label: 'Live Session Spotlight Label',
    defaultValue: 'Happening Right Now',
  },
  {
    key: 'hub.noticesHeading',
    section: 'hub',
    subGroupId: 'hub-notices',
    subGroupTitle: 'Live Notices & Updates',
    label: 'Notices Section Heading',
    defaultValue: 'Live Notices & Updates',
  },
  {
    key: 'hub.notice1.title',
    section: 'hub',
    subGroupId: 'hub-notices',
    subGroupTitle: 'Live Notices & Updates',
    label: 'Notice 1 Title',
    defaultValue: 'Supplier of the Year Awards 2026',
    compactHalf: true,
  },
  {
    key: 'hub.notice1.meta',
    section: 'hub',
    subGroupId: 'hub-notices',
    subGroupTitle: 'Live Notices & Updates',
    label: 'Notice 1 Time / Tag',
    defaultValue: '16:30 Today',
    compactHalf: true,
  },
  {
    key: 'hub.notice1.body',
    section: 'hub',
    subGroupId: 'hub-notices',
    subGroupTitle: 'Live Notices & Updates',
    label: 'Notice 1 Description',
    defaultValue:
      'Award ceremony starts at 16:30 in The Porter Tun, honoring category excellence across Supply Chain, Innovation, and ESG Sustainability.',
    multiline: true,
  },
  {
    key: 'hub.notice2.title',
    section: 'hub',
    subGroupId: 'hub-notices',
    subGroupTitle: 'Live Notices & Updates',
    label: 'Notice 2 Title',
    defaultValue: 'Supplier Networking Luncheon',
    compactHalf: true,
  },
  {
    key: 'hub.notice2.meta',
    section: 'hub',
    subGroupId: 'hub-notices',
    subGroupTitle: 'Live Notices & Updates',
    label: 'Notice 2 Time / Tag',
    defaultValue: '12:45 - 14:00',
    compactHalf: true,
  },
  {
    key: 'hub.notice2.body',
    section: 'hub',
    subGroupId: 'hub-notices',
    subGroupTitle: 'Live Notices & Updates',
    label: 'Notice 2 Description',
    defaultValue:
      'Two-course seated luncheon served across the historic Sugar Rooms and The Brewery cobbled courtyard.',
    multiline: true,
  },
  {
    key: 'hub.notice3.title',
    section: 'hub',
    subGroupId: 'hub-notices',
    subGroupTitle: 'Live Notices & Updates',
    label: 'Notice 3 Title (Wi-Fi)',
    defaultValue: 'Venue High-Speed Wi-Fi',
    compactHalf: true,
  },
  {
    key: 'hub.notice3.meta',
    section: 'hub',
    subGroupId: 'hub-notices',
    subGroupTitle: 'Live Notices & Updates',
    label: 'Notice 3 Tag',
    defaultValue: 'Free Delegate Access',
    compactHalf: true,
  },
  {
    key: 'hub.notice3.wifiNetwork',
    section: 'hub',
    subGroupId: 'hub-notices',
    subGroupTitle: 'Live Notices & Updates',
    label: 'Wi-Fi Network Name',
    defaultValue: 'TheBrewery-Guest',
    compactHalf: true,
  },
  {
    key: 'hub.notice3.wifiPassword',
    section: 'hub',
    subGroupId: 'hub-notices',
    subGroupTitle: 'Live Notices & Updates',
    label: 'Wi-Fi Password',
    defaultValue: 'SuperSuppliers26',
    compactHalf: true,
  },
  {
    key: 'hub.notice4.title',
    section: 'hub',
    subGroupId: 'hub-notices',
    subGroupTitle: 'Live Notices & Updates',
    label: 'Notice 4 Title',
    defaultValue: 'Executive JBP Meeting Suites',
    compactHalf: true,
  },
  {
    key: 'hub.notice4.meta',
    section: 'hub',
    subGroupId: 'hub-notices',
    subGroupTitle: 'Live Notices & Updates',
    label: 'Notice 4 Room / Tag',
    defaultValue: 'Queen Charlotte',
    compactHalf: true,
  },
  {
    key: 'hub.notice4.body',
    section: 'hub',
    subGroupId: 'hub-notices',
    subGroupTitle: 'Live Notices & Updates',
    label: 'Notice 4 Description',
    defaultValue:
      'Pre-booked supplier Joint Business Planning bilateral meeting pods available on Level 1.',
    multiline: true,
  },
  {
    key: 'hub.quoteText',
    section: 'hub',
    subGroupId: 'hub-quote',
    subGroupTitle: 'Executive Leadership Quote',
    label: 'Quote Body',
    defaultValue:
      'Our suppliers and brand partners are essential to Superdrug’s continued market growth. Together, we are creating accessible luxury in beauty, essential everyday healthcare, and high street excitement for millions of UK customers.',
    multiline: true,
  },
  {
    key: 'hub.quoteAuthor',
    section: 'hub',
    subGroupId: 'hub-quote',
    subGroupTitle: 'Executive Leadership Quote',
    label: 'Quote Author',
    defaultValue: 'Peter Macnab',
    compactHalf: true,
  },
  {
    key: 'hub.quoteRole',
    section: 'hub',
    subGroupId: 'hub-quote',
    subGroupTitle: 'Executive Leadership Quote',
    label: 'Author Title / Role',
    defaultValue: 'Chief Executive Officer, Superdrug',
    compactHalf: true,
  },

  // ---- NAVIGATION & KEY LABELS ----
  {
    key: 'nav.hub',
    section: 'labels',
    subGroupId: 'labels-nav',
    subGroupTitle: 'Bottom Navigation Tabs',
    label: 'Tab 1 (Hub)',
    defaultValue: 'Hub',
    compactHalf: true,
  },
  {
    key: 'nav.runningOrder',
    section: 'labels',
    subGroupId: 'labels-nav',
    subGroupTitle: 'Bottom Navigation Tabs',
    label: 'Tab 2 (Running Order)',
    defaultValue: 'Running Order',
    compactHalf: true,
  },
  {
    key: 'nav.tablePlan',
    section: 'labels',
    subGroupId: 'labels-nav',
    subGroupTitle: 'Bottom Navigation Tabs',
    label: 'Tab 3 (Table Plan)',
    defaultValue: 'Table Plan',
    compactHalf: true,
  },
  {
    key: 'nav.interactions',
    section: 'labels',
    subGroupId: 'labels-nav',
    subGroupTitle: 'Bottom Navigation Tabs',
    label: 'Tab 4 (Interactions)',
    defaultValue: 'Interactions',
    compactHalf: true,
  },
  {
    key: 'hub.quickAccessHeading',
    section: 'labels',
    subGroupId: 'labels-hub',
    subGroupTitle: 'Hub Quick Access Labels',
    label: 'Quick Access Heading',
    defaultValue: 'Quick Access',
  },
  {
    key: 'hub.tablePlanCardTitle',
    section: 'labels',
    subGroupId: 'labels-hub',
    subGroupTitle: 'Hub Quick Access Labels',
    label: 'Table Plan Card Title',
    defaultValue: 'Table Plan',
    compactHalf: true,
  },
  {
    key: 'hub.tablePlanCardSubtitle',
    section: 'labels',
    subGroupId: 'labels-hub',
    subGroupTitle: 'Hub Quick Access Labels',
    label: 'Table Plan Card Subtitle',
    defaultValue: 'Type your name to find your assigned table',
    compactHalf: true,
  },
  {
    key: 'runningOrder.heading',
    section: 'labels',
    subGroupId: 'labels-running-order',
    subGroupTitle: 'Running Order Page',
    label: 'Page Heading',
    defaultValue: 'Running Order',
    compactHalf: true,
  },
  {
    key: 'runningOrder.bannerLabel',
    section: 'labels',
    subGroupId: 'labels-running-order',
    subGroupTitle: 'Running Order Page',
    label: 'Schedule Strip Title',
    defaultValue: 'Official Conference Schedule',
    compactHalf: true,
  },
  {
    key: 'tablePlan.heading',
    section: 'labels',
    subGroupId: 'labels-table-plan',
    subGroupTitle: 'Table Plan Page',
    label: 'Page Heading',
    defaultValue: 'Table Plan',
    compactHalf: true,
  },
  {
    key: 'tablePlan.subtitle',
    section: 'labels',
    subGroupId: 'labels-table-plan',
    subGroupTitle: 'Table Plan Page',
    label: 'Lookup Subtitle',
    defaultValue: 'Type your name below to find your assigned table.',
    compactHalf: true,
  },
  {
    key: 'tablePlan.comingSoonTitle',
    section: 'labels',
    subGroupId: 'labels-table-plan',
    subGroupTitle: 'Table Plan Page',
    label: 'Unpublished Heading',
    defaultValue: 'Table Plan Coming Soon',
  },
  {
    key: 'tablePlan.comingSoonBody',
    section: 'labels',
    subGroupId: 'labels-table-plan',
    subGroupTitle: 'Table Plan Page',
    label: 'Unpublished Message',
    defaultValue:
      'The seating list has not been published yet. Please check back shortly or ask a member of the welcome team.',
    multiline: true,
  },
  {
    key: 'interactions.heading',
    section: 'labels',
    subGroupId: 'labels-interactions',
    subGroupTitle: 'Interactions Page',
    label: 'Page Heading',
    defaultValue: 'Interactions',
    compactHalf: true,
  },
  {
    key: 'interactions.subtitle',
    section: 'labels',
    subGroupId: 'labels-interactions',
    subGroupTitle: 'Interactions Page',
    label: 'Page Subtitle',
    defaultValue: 'Live audience polling & keynote speaker directory',
    compactHalf: true,
  },
  {
    key: 'interactions.pollsTab',
    section: 'labels',
    subGroupId: 'labels-interactions',
    subGroupTitle: 'Interactions Page',
    label: 'Polls Sub-Tab Label',
    defaultValue: 'Live Polls',
    compactHalf: true,
  },
  {
    key: 'interactions.speakersTab',
    section: 'labels',
    subGroupId: 'labels-interactions',
    subGroupTitle: 'Interactions Page',
    label: 'Speakers Sub-Tab Label',
    defaultValue: 'Speakers',
    compactHalf: true,
  },
  {
    key: 'interactions.speakersHeading',
    section: 'labels',
    subGroupId: 'labels-interactions',
    subGroupTitle: 'Interactions Page',
    label: 'Speakers Directory Heading',
    defaultValue: 'Keynote Speakers & Leaders',
  },
];

function buildAgendaFields(): TextFieldDefinition[] {
  const fields: TextFieldDefinition[] = [];
  for (const session of INITIAL_SESSIONS) {
    const subGroupId = `agenda-${session.id}`;
    const subGroupTitle = session.title;
    const subGroupMeta = `${session.time} – ${session.endTime} · ${session.track}`;

    fields.push(
      {
        key: `session.${session.id}.time`,
        section: 'agenda',
        subGroupId,
        subGroupTitle,
        subGroupMeta,
        label: 'Start Time',
        defaultValue: session.time,
        compactHalf: true,
      },
      {
        key: `session.${session.id}.endTime`,
        section: 'agenda',
        subGroupId,
        subGroupTitle,
        subGroupMeta,
        label: 'End Time',
        defaultValue: session.endTime,
        compactHalf: true,
      },
      {
        key: `session.${session.id}.title`,
        section: 'agenda',
        subGroupId,
        subGroupTitle,
        subGroupMeta,
        label: 'Session Title',
        defaultValue: session.title,
      },
      {
        key: `session.${session.id}.stage`,
        section: 'agenda',
        subGroupId,
        subGroupTitle,
        subGroupMeta,
        label: 'Stage / Room',
        defaultValue: session.stage,
        compactHalf: true,
      },
      {
        key: `session.${session.id}.presenters`,
        section: 'agenda',
        subGroupId,
        subGroupTitle,
        subGroupMeta,
        label: 'Presenters Summary',
        defaultValue: session.presenters,
        compactHalf: true,
      },
      {
        key: `session.${session.id}.description`,
        section: 'agenda',
        subGroupId,
        subGroupTitle,
        subGroupMeta,
        label: 'Session Overview',
        defaultValue: session.description,
        multiline: true,
      }
    );

    if (!session.isBreak) {
      session.speakers.forEach((speaker, idx) => {
        fields.push({
          key: `session.${session.id}.speaker.${idx}.name`,
          section: 'agenda',
          subGroupId,
          subGroupTitle,
          subGroupMeta,
          label: `Speaker ${idx + 1} Name`,
          defaultValue: speaker.name,
          compactHalf: true,
        });
        fields.push({
          key: `session.${session.id}.speaker.${idx}.title`,
          section: 'agenda',
          subGroupId,
          subGroupTitle,
          subGroupMeta,
          label: `Speaker ${idx + 1} Role`,
          defaultValue: speaker.title || '',
          compactHalf: true,
        });
      });
    }
  }
  return fields;
}

function buildFeaturedSpeakerFields(): TextFieldDefinition[] {
  const fields: TextFieldDefinition[] = [];
  for (const speaker of FEATURED_SPEAKERS) {
    const subGroupId = `speaker-${speaker.id}`;
    fields.push(
      {
        key: `speaker.${speaker.id}.name`,
        section: 'speakers',
        subGroupId,
        subGroupTitle: speaker.name,
        subGroupMeta: speaker.sessionTitle,
        label: 'Speaker / Team Name',
        defaultValue: speaker.name,
        compactHalf: true,
      },
      {
        key: `speaker.${speaker.id}.role`,
        section: 'speakers',
        subGroupId,
        subGroupTitle: speaker.name,
        subGroupMeta: speaker.sessionTitle,
        label: 'Role / Title',
        defaultValue: speaker.role,
        compactHalf: true,
      },
      {
        key: `speaker.${speaker.id}.sessionTitle`,
        section: 'speakers',
        subGroupId,
        subGroupTitle: speaker.name,
        subGroupMeta: speaker.sessionTitle,
        label: 'Session Title',
        defaultValue: speaker.sessionTitle,
      },
      {
        key: `speaker.${speaker.id}.bio`,
        section: 'speakers',
        subGroupId,
        subGroupTitle: speaker.name,
        subGroupMeta: speaker.sessionTitle,
        label: 'Biography',
        defaultValue: speaker.bio,
        multiline: true,
      }
    );
  }
  return fields;
}

export const TEXT_REGISTRY: TextFieldDefinition[] = [
  ...STATIC_TEXT_FIELDS.filter((f) => f.section === 'header'),
  ...STATIC_TEXT_FIELDS.filter((f) => f.section === 'hub'),
  ...buildAgendaFields(),
  ...buildFeaturedSpeakerFields(),
  ...STATIC_TEXT_FIELDS.filter((f) => f.section === 'labels'),
];

export const TEXT_DEFAULTS_MAP: Record<string, string> = TEXT_REGISTRY.reduce(
  (acc, field) => {
    acc[field.key] = field.defaultValue;
    return acc;
  },
  {} as Record<string, string>
);

export function resolveText(
  overrides: TextOverridesMap,
  key: string,
  fallback?: string
): string {
  if (Object.prototype.hasOwnProperty.call(overrides, key)) {
    return overrides[key];
  }
  if (fallback !== undefined) {
    return fallback;
  }
  return TEXT_DEFAULTS_MAP[key] ?? '';
}

export function pruneDefaultOverrides(draft: TextOverridesMap): TextOverridesMap {
  const cleaned: TextOverridesMap = {};
  for (const field of TEXT_REGISTRY) {
    if (!Object.prototype.hasOwnProperty.call(draft, field.key)) continue;
    const val = draft[field.key];
    if (val !== field.defaultValue) {
      cleaned[field.key] = val;
    }
  }
  return cleaned;
}

export function getMergedSessions(overrides: TextOverridesMap): Session[] {
  return INITIAL_SESSIONS.map((session) => ({
    ...session,
    time: resolveText(overrides, `session.${session.id}.time`, session.time),
    endTime: resolveText(overrides, `session.${session.id}.endTime`, session.endTime),
    title: resolveText(overrides, `session.${session.id}.title`, session.title),
    stage: resolveText(overrides, `session.${session.id}.stage`, session.stage),
    presenters: resolveText(overrides, `session.${session.id}.presenters`, session.presenters),
    description: resolveText(overrides, `session.${session.id}.description`, session.description),
    speakers: session.isBreak
      ? session.speakers
      : session.speakers.map((speaker, idx) => ({
          ...speaker,
          name: resolveText(overrides, `session.${session.id}.speaker.${idx}.name`, speaker.name),
          title: resolveText(
            overrides,
            `session.${session.id}.speaker.${idx}.title`,
            speaker.title ?? ''
          ),
        })),
  }));
}

export function getMergedSpeakers(overrides: TextOverridesMap): Speaker[] {
  return FEATURED_SPEAKERS.map((speaker) => ({
    ...speaker,
    name: resolveText(overrides, `speaker.${speaker.id}.name`, speaker.name),
    role: resolveText(overrides, `speaker.${speaker.id}.role`, speaker.role),
    sessionTitle: resolveText(
      overrides,
      `speaker.${speaker.id}.sessionTitle`,
      speaker.sessionTitle
    ),
    bio: resolveText(overrides, `speaker.${speaker.id}.bio`, speaker.bio),
  }));
}

export function getMergedBrandConfig(
  brandConfig: BrandConfig,
  overrides: TextOverridesMap
): BrandConfig {
  return {
    ...brandConfig,
    name: resolveText(overrides, 'brand.name', brandConfig.name),
    subTitle: resolveText(overrides, 'brand.subTitle', brandConfig.subTitle),
    eventName: resolveText(overrides, 'brand.eventName', brandConfig.eventName),
    tagline: resolveText(overrides, 'brand.tagline', brandConfig.tagline),
    date: resolveText(overrides, 'brand.date', brandConfig.date),
    dateShort: resolveText(overrides, 'brand.dateShort', brandConfig.dateShort),
    venue: resolveText(overrides, 'brand.venue', brandConfig.venue),
    venueAddress: resolveText(overrides, 'brand.venueAddress', brandConfig.venueAddress),
  };
}

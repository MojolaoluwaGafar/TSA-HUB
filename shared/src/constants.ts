// Single source of truth for the fixed lists used by both client and server.
// Adding a value here makes the compiler point at every place that must handle it.

export const TRACKS = ['fullstack', 'data', 'cyber', 'design'] as const;
export type Track = (typeof TRACKS)[number];

export const TRACK_LABELS: Record<Track, string> = {
  fullstack: 'Fullstack Development',
  data: 'Data Analysis',
  cyber: 'Cybersecurity',
  design: 'UI/UX Design',
};

/** Feed channels: one per track plus a shared "general" channel. */
export const CHANNELS = ['general', ...TRACKS] as const;
export type Channel = (typeof CHANNELS)[number];

export const ROLES = ['student', 'tutor', 'admin'] as const;
export type Role = (typeof ROLES)[number];

export const LINK_TYPES = [
  'github',
  'live',
  'dashboard',
  'notebook',
  'certification',
  'ctf',
  'figma',
  'behance',
  'other',
] as const;
export type LinkType = (typeof LINK_TYPES)[number];

export const NOTIFICATION_TYPES = ['like', 'reply', 'follow'] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export const BUDDY_MODES = ['explain', 'hint', 'quiz'] as const;
export type BuddyMode = (typeof BUDDY_MODES)[number];

export const REPORT_REASONS = [
  'spam',
  'harassment',
  'inappropriate',
  'misinformation',
  'other',
] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

export const REPORT_STATUSES = ['open', 'actioned', 'dismissed'] as const;
export type ReportStatus = (typeof REPORT_STATUSES)[number];

/** Field limits shared by Mongoose validation, Zod schemas and form UIs. */
export const LIMITS = {
  nameMax: 60,
  usernameMin: 3,
  usernameMax: 30,
  bioMax: 300,
  skillsMax: 20,
  skillMax: 40,
  linksMax: 10,
  linkLabelMax: 60,
  postBodyMax: 5000,
  postImagesMax: 4,
  reportNoteMax: 500,
  buddyQuestionMax: 2000,
} as const;

/** Client polls notifications on this interval (no WebSockets in v1). */
export const NOTIFICATION_POLL_MS = 60_000;

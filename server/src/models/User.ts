import { Schema, model, type InferSchemaType, type HydratedDocument } from 'mongoose';
import { LIMITS, LINK_TYPES, ROLES, TRACKS } from '@tsa-hub/shared';

// Empty values pass; use `required` where a URL is mandatory.
const httpUrl = {
  validator: (value: string | null | undefined) => !value || /^https?:\/\/\S+$/i.test(value),
  message: 'must be an http(s) URL',
};

const portfolioLinkSchema = new Schema(
  {
    type: { type: String, enum: LINK_TYPES, required: true },
    url: { type: String, required: true, trim: true, maxlength: 500, validate: httpUrl },
    label: { type: String, trim: true, maxlength: LIMITS.linkLabelMax },
  },
  { _id: false },
);

const userSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'must be a valid email'],
    },
    // Never returned by queries unless explicitly selected with .select('+passwordHash').
    passwordHash: { type: String, required: true, select: false },
    name: { type: String, required: true, trim: true, maxlength: LIMITS.nameMax },
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      minlength: LIMITS.usernameMin,
      maxlength: LIMITS.usernameMax,
      match: [/^[a-z0-9_]+$/, 'may only contain letters, numbers and underscores'],
    },
    role: { type: String, enum: ROLES, default: 'student', required: true },
    track: { type: String, enum: TRACKS, required: true },
    // Only students belong to a cohort; tutors and admins may leave it empty.
    cohort: {
      type: Number,
      min: 1,
      validate: { validator: Number.isInteger, message: 'must be a whole number' },
      required: [
        function (this: { role?: string }) {
          return this.role === 'student';
        },
        'cohort is required for students',
      ],
    },
    bio: { type: String, trim: true, maxlength: LIMITS.bioMax, default: '' },
    skills: {
      type: [{ type: String, trim: true, maxlength: LIMITS.skillMax }],
      default: [],
      validate: {
        validator: (v: string[]) => v.length <= LIMITS.skillsMax,
        message: `at most ${LIMITS.skillsMax} skills`,
      },
    },
    avatarUrl: { type: String, trim: true, default: null, validate: httpUrl },
    links: {
      type: [portfolioLinkSchema],
      default: [],
      validate: {
        validator: (v: unknown[]) => v.length <= LIMITS.linksMax,
        message: `at most ${LIMITS.linksMax} links`,
      },
    },
    // null = active. Set by an admin to suspend the account.
    suspendedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

export type UserFields = InferSchemaType<typeof userSchema>;
export type UserDocument = HydratedDocument<UserFields>;
export const User = model('User', userSchema);

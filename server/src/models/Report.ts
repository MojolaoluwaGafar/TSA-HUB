import { Schema, model, type InferSchemaType } from 'mongoose';
import { LIMITS, REPORT_REASONS, REPORT_STATUSES } from '@tsa-hub/shared';

const reportSchema = new Schema(
  {
    post: { type: Schema.Types.ObjectId, ref: 'Post', required: true },
    reporter: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    reason: { type: String, enum: REPORT_REASONS, required: true },
    note: { type: String, trim: true, maxlength: LIMITS.reportNoteMax, default: '' },
    // open → actioned (post hidden / user suspended) or dismissed.
    status: { type: String, enum: REPORT_STATUSES, default: 'open', required: true },
    resolvedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    resolvedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

// A user can report a given post only once.
reportSchema.index({ post: 1, reporter: 1 }, { unique: true });
// Admin moderation queue: open reports, oldest first.
reportSchema.index({ status: 1, createdAt: 1 });

export type ReportFields = InferSchemaType<typeof reportSchema>;
export const Report = model('Report', reportSchema);

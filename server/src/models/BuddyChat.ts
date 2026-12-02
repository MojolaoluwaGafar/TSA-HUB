import { Schema, model, type InferSchemaType } from 'mongoose';
import { BUDDY_MODES, LIMITS, TRACKS } from '@tsa-hub/shared';

const sourceSchema = new Schema(
  {
    noteId: { type: Schema.Types.ObjectId, required: true },
    lesson: { type: String, required: true },
    title: { type: String, required: true },
  },
  { _id: false },
);

/**
 * One question-and-answer turn with the study buddy. Turns sharing a conversationId form a chat.
 * One document per turn makes both limits simple queries:
 * - daily question limit: count of a user's turns since midnight (Lagos time)
 * - monthly spend cap: sum of costUsd since the start of the month
 */
const buddyChatSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    conversationId: { type: Schema.Types.ObjectId, required: true },
    // The student's track when asked; answers only ever use this track's notes.
    track: { type: String, enum: TRACKS, required: true },
    mode: { type: String, enum: BUDDY_MODES, required: true },
    question: { type: String, required: true, trim: true, maxlength: LIMITS.buddyQuestionMax },
    // Filled in when the streamed answer completes.
    answer: { type: String, default: '' },
    sources: { type: [sourceSchema], default: [] },
    model: { type: String, default: null },
    inputTokens: { type: Number, default: 0, min: 0 },
    outputTokens: { type: Number, default: 0, min: 0 },
    costUsd: { type: Number, default: 0, min: 0 },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

// Daily limit count and a student's history, newest first.
buddyChatSchema.index({ user: 1, createdAt: -1 });
// Loading a conversation in order.
buddyChatSchema.index({ conversationId: 1, createdAt: 1 });
// Monthly spend total.
buddyChatSchema.index({ createdAt: 1 });

export type BuddyChatFields = InferSchemaType<typeof buddyChatSchema>;
export const BuddyChat = model('BuddyChat', buddyChatSchema, 'buddyChats');

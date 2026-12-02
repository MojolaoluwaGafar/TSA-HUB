import { Schema, model, type InferSchemaType } from 'mongoose';
import { TRACKS } from '@tsa-hub/shared';

/**
 * One piece of an uploaded course note, with its embedding.
 * Chunks from the same upload share a noteId, so a note can be listed, replaced or deleted as a unit.
 *
 * Vector search uses an Atlas Vector Search index on `embedding` with `track` as a filter field.
 * Mongoose cannot create that index; see "Atlas Vector Search index" in the README.
 */
const noteChunkSchema = new Schema(
  {
    noteId: { type: Schema.Types.ObjectId, required: true },
    track: { type: String, enum: TRACKS, required: true },
    // Shown to students as the answer's source, e.g. "Week 3 – React state".
    lesson: { type: String, required: true, trim: true, maxlength: 120 },
    // Original file name or title of the upload.
    title: { type: String, required: true, trim: true, maxlength: 200 },
    chunkIndex: { type: Number, required: true, min: 0 },
    text: { type: String, required: true },
    // Large: excluded from normal queries; vector search reads it inside Atlas.
    embedding: { type: [Number], required: true, select: false },
    uploadedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

noteChunkSchema.index({ noteId: 1, chunkIndex: 1 }, { unique: true });
// Listing a track's notes and lessons for tutors.
noteChunkSchema.index({ track: 1, lesson: 1 });

export type NoteChunkFields = InferSchemaType<typeof noteChunkSchema>;
export const NoteChunk = model('NoteChunk', noteChunkSchema, 'noteChunks');

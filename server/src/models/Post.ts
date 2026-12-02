import { Schema, model, type InferSchemaType, type HydratedDocument } from 'mongoose';
import { CHANNELS, LIMITS } from '@tsa-hub/shared';

const imageSchema = new Schema(
  {
    url: { type: String, required: true, trim: true, match: /^https:\/\/\S+$/ },
    // Stored so the feed can reserve space before the image loads (no layout jump).
    width: { type: Number, required: true, min: 1 },
    height: { type: Number, required: true, min: 1 },
  },
  { _id: false },
);

const postSchema = new Schema(
  {
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    channel: { type: String, enum: CHANNELS, required: true },
    // null for top-level posts; the parent post's id for replies (replies copy the parent's channel).
    parent: { type: Schema.Types.ObjectId, ref: 'Post', default: null },
    // Markdown source; rendered and sanitised on the client.
    body: { type: String, trim: true, maxlength: LIMITS.postBodyMax, default: '' },
    images: {
      type: [imageSchema],
      default: [],
      validate: {
        validator: (v: unknown[]) => v.length <= LIMITS.postImagesMax,
        message: `at most ${LIMITS.postImagesMax} images`,
      },
    },
    // Ids of users who liked the post. Fine at academy scale; likeCount avoids loading it for counts.
    likes: { type: [{ type: Schema.Types.ObjectId, ref: 'User' }], default: [], select: false },
    likeCount: { type: Number, default: 0, min: 0 },
    replyCount: { type: Number, default: 0, min: 0 },
    // Moderation: hidden posts are left out of feeds but kept for the audit trail.
    hiddenAt: { type: Date, default: null },
    hiddenBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true },
);

postSchema.pre('validate', function () {
  if (!this.body && this.images.length === 0) {
    this.invalidate('body', 'a post needs text or at least one image');
  }
});

// Main feed (parent: null) and reply threads (parent: postId), newest first.
postSchema.index({ parent: 1, createdAt: -1 });
// Channel feeds.
postSchema.index({ channel: 1, parent: 1, createdAt: -1 });
// Following feed and profile pages.
postSchema.index({ author: 1, createdAt: -1 });

export type PostFields = InferSchemaType<typeof postSchema>;
export type PostDocument = HydratedDocument<PostFields>;
export const Post = model('Post', postSchema);

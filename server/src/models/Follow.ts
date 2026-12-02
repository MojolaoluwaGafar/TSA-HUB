import { Schema, model, type InferSchemaType } from 'mongoose';

const followSchema = new Schema(
  {
    follower: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    following: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

followSchema.pre('validate', function () {
  if (this.follower && this.following && this.follower.equals(this.following)) {
    this.invalidate('following', 'you cannot follow yourself');
  }
});

// One follow per pair; also serves "who does X follow" (follower prefix).
followSchema.index({ follower: 1, following: 1 }, { unique: true });
// "Who follows X", newest first.
followSchema.index({ following: 1, createdAt: -1 });

export type FollowFields = InferSchemaType<typeof followSchema>;
export const Follow = model('Follow', followSchema);

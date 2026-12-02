import mongoose from 'mongoose';
import type { Track } from '@tsa-hub/shared';
import {
  BuddyChat,
  Follow,
  Notification,
  NoteChunk,
  Post,
  Report,
  User,
} from '../src/models/index.ts';
import { clearTestDb, startTestDb, stopTestDb } from './helpers/db.ts';

beforeAll(startTestDb);
afterEach(clearTestDb);
afterAll(stopTestDb);

const id = () => new mongoose.Types.ObjectId();

// `overrides` is loosely typed on purpose: some tests pass invalid values to check validation.
function studentData(overrides: object = {}) {
  return {
    email: 'Ada@Example.com',
    passwordHash: 'hashed',
    name: 'Ada',
    username: 'Ada_L',
    track: 'fullstack' as Track,
    cohort: 4,
    ...overrides,
  };
}

describe('User', () => {
  it('normalises email and username to lowercase and defaults role to student', async () => {
    const user = await User.create(studentData());

    expect(user.email).toBe('ada@example.com');
    expect(user.username).toBe('ada_l');
    expect(user.role).toBe('student');
    expect(user.suspendedAt).toBeNull();
  });

  it('never returns passwordHash unless explicitly selected', async () => {
    await User.create(studentData());

    expect((await User.findOne())?.passwordHash).toBeUndefined();
    expect((await User.findOne().select('+passwordHash'))?.passwordHash).toBe('hashed');
  });

  it('rejects duplicate emails and usernames regardless of case', async () => {
    await User.create(studentData());

    await expect(
      User.create(studentData({ email: 'ADA@example.com', username: 'other' })),
    ).rejects.toMatchObject({ code: 11000 });
    await expect(
      User.create(studentData({ email: 'other@example.com', username: 'ADA_L' })),
    ).rejects.toMatchObject({ code: 11000 });
  });

  it('rejects unknown tracks, roles and link types', async () => {
    const err = await User.create(
      studentData({
        track: 'marketing',
        role: 'superuser',
        links: [{ type: 'tiktok', url: 'https://x.y' }],
      }),
    ).catch((e: unknown) => e);

    expect(err).toBeInstanceOf(mongoose.Error.ValidationError);
    const paths = Object.keys((err as mongoose.Error.ValidationError).errors);
    expect(paths).toEqual(expect.arrayContaining(['track', 'role', 'links.0.type']));
  });

  it('requires a cohort for students but not for tutors', async () => {
    await expect(User.create(studentData({ cohort: undefined }))).rejects.toThrow(
      /cohort is required/,
    );
    await expect(
      User.create(studentData({ cohort: undefined, role: 'tutor' })),
    ).resolves.toBeDefined();
  });

  it('rejects non-http portfolio links', async () => {
    await expect(
      User.create(studentData({ links: [{ type: 'github', url: 'javascript:alert(1)' }] })),
    ).rejects.toThrow(/http\(s\) URL/);
  });
});

describe('Post', () => {
  it('needs text or at least one image', async () => {
    await expect(Post.create({ author: id(), channel: 'general', body: '   ' })).rejects.toThrow(
      /needs text or at least one image/,
    );
    await expect(
      Post.create({
        author: id(),
        channel: 'design',
        images: [{ url: 'https://res.cloudinary.com/x.png', width: 800, height: 600 }],
      }),
    ).resolves.toBeDefined();
  });

  it('rejects unknown channels and more than 4 images', async () => {
    const image = { url: 'https://res.cloudinary.com/x.png', width: 1, height: 1 };
    const err = await Post.create({
      author: id(),
      channel: 'random' as never,
      body: 'hi',
      images: [image, image, image, image, image],
    }).catch((e: unknown) => e);

    const paths = Object.keys((err as mongoose.Error.ValidationError).errors);
    expect(paths).toEqual(expect.arrayContaining(['channel', 'images']));
  });

  it('defaults to a visible top-level post with zero counts', async () => {
    const post = await Post.create({ author: id(), channel: 'data', body: '`df.head()`' });

    expect(post.parent).toBeNull();
    expect(post.hiddenAt).toBeNull();
    expect(post.likeCount).toBe(0);
    expect(post.replyCount).toBe(0);
  });
});

describe('Follow', () => {
  it('prevents following yourself', async () => {
    const me = id();
    await expect(Follow.create({ follower: me, following: me })).rejects.toThrow(
      /cannot follow yourself/,
    );
  });

  it('allows each follow only once', async () => {
    const a = id();
    const b = id();
    await Follow.create({ follower: a, following: b });

    await expect(Follow.create({ follower: a, following: b })).rejects.toMatchObject({
      code: 11000,
    });
  });
});

describe('Report', () => {
  it('lets a user report a post only once and starts as open', async () => {
    const post = id();
    const reporter = id();
    const report = await Report.create({ post, reporter, reason: 'spam' });

    expect(report.status).toBe('open');
    await expect(Report.create({ post, reporter, reason: 'other' })).rejects.toMatchObject({
      code: 11000,
    });
  });
});

describe('Notification', () => {
  it('has a 90-day TTL index on createdAt', async () => {
    const indexes = await Notification.collection.indexes();
    const ttl = indexes.find((i) => i.expireAfterSeconds !== undefined);

    expect(ttl?.key).toEqual({ createdAt: 1 });
    expect(ttl?.expireAfterSeconds).toBe(90 * 24 * 60 * 60);
  });
});

describe('NoteChunk', () => {
  it('stores in the noteChunks collection and hides embeddings by default', async () => {
    await NoteChunk.create({
      noteId: id(),
      track: 'cyber',
      lesson: 'Week 2 – Network defence',
      title: 'week2.md',
      chunkIndex: 0,
      text: 'Firewalls filter traffic…',
      embedding: [0.1, 0.2, 0.3],
      uploadedBy: id(),
    });

    expect(NoteChunk.collection.collectionName).toBe('noteChunks');
    expect((await NoteChunk.findOne())?.embedding).toBeUndefined();
  });
});

describe('BuddyChat', () => {
  it('stores in the buddyChats collection and rejects unknown modes', async () => {
    expect(BuddyChat.collection.collectionName).toBe('buddyChats');
    await expect(
      BuddyChat.create({
        user: id(),
        conversationId: id(),
        track: 'data',
        mode: 'cheat' as never,
        question: 'What is a pivot table?',
      }),
    ).rejects.toThrow(/mode/);
  });
});

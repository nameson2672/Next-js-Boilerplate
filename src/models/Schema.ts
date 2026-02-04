import { boolean, integer, jsonb, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

// This file defines the structure of your database tables using the Drizzle ORM.

// To modify the database schema:
// 1. Update this file with your desired changes.
// 2. Generate a new migration by running: `npm run db:generate`

// The generated migration file will reflect your schema changes.
// It automatically run the command `db-server:file`, which apply the migration before Next.js starts in development mode,
// Alternatively, if your database is running, you can run `npm run db:migrate` and there is no need to restart the server.

// Need a database for production? Check out https://www.prisma.io/?via=nextjsboilerplate
// Tested and compatible with Next.js Boilerplate

export const counterSchema = pgTable('counter', {
  id: serial('id').primaryKey(),
  count: integer('count').default(0),
  updatedAt: timestamp('updated_at', { mode: 'date' })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
  createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
});

export const onboardingInfo = pgTable('onboarding_info', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull(),
  purpose: text('purpose').notNull(),
  source: text('source').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// ClientProof.co Schema

// Workspaces - Top level container for organizing testimonials
export const workspaces = pgTable('workspaces', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull(), // Clerk user ID
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description'),
  createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { mode: 'date' })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

// Review Forms - Customizable forms for collecting testimonials
export const reviewForms = pgTable('review_forms', {
  id: serial('id').primaryKey(),
  workspaceId: integer('workspace_id').notNull().references(() => workspaces.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description'),
  productName: text('product_name').notNull(),
  productDescription: text('product_description'),
  customQuestions: jsonb('custom_questions').$type<Array<{ id: string; question: string; required: boolean }>>(),
  isActive: boolean('is_active').default(true).notNull(),
  createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { mode: 'date' })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

// Testimonials - Client reviews and feedback
export const testimonials = pgTable('testimonials', {
  id: serial('id').primaryKey(),
  workspaceId: integer('workspace_id').notNull().references(() => workspaces.id, { onDelete: 'cascade' }),
  formId: integer('form_id').notNull().references(() => reviewForms.id, { onDelete: 'cascade' }),
  reviewerName: text('reviewer_name').notNull(),
  reviewerEmail: text('reviewer_email'),
  reviewerCompany: text('reviewer_company'),
  reviewerRole: text('reviewer_role'),
  reviewerAvatar: text('reviewer_avatar'),
  rating: integer('rating').notNull(), // 1-5 stars
  content: text('content').notNull(),
  tags: jsonb('tags').$type<string[]>().default([]),
  customAnswers: jsonb('custom_answers').$type<Record<string, string>>(),
  isApproved: boolean('is_approved').default(false).notNull(),
  isPublished: boolean('is_published').default(false).notNull(),
  submittedAt: timestamp('submitted_at', { mode: 'date' }).defaultNow().notNull(),
  approvedAt: timestamp('approved_at', { mode: 'date' }),
});

// Wall of Love - Embeddable testimonial displays (multiple per workspace)
export const wallOfLove = pgTable('wall_of_love', {
  id: serial('id').primaryKey(),
  workspaceId: integer('workspace_id').notNull().references(() => workspaces.id, { onDelete: 'cascade' }),
  name: text('name').notNull(), // e.g., "Homepage Wall", "About Page Wall"
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  description: text('description'),
  theme: text('theme').notNull().default('light'), // 'light' | 'dark' | 'custom'
  layout: text('layout').notNull().default('grid'), // 'grid' | 'masonry' | 'carousel'
  maxTestimonials: integer('max_testimonials'), // null = show all
  filterByRating: integer('filter_by_rating'), // minimum rating, null = all
  filterByTags: jsonb('filter_by_tags').$type<string[]>(),
  selectedTestimonialIds: jsonb('selected_testimonial_ids').$type<number[]>(), // manually selected, null = auto
  showRating: boolean('show_rating').default(true).notNull(),
  showDate: boolean('show_date').default(true).notNull(),
  showCompany: boolean('show_company').default(true).notNull(),
  customCss: text('custom_css'),
  backgroundColor: text('background_color').default('#ffffff'),
  textColor: text('text_color').default('#000000'),
  accentColor: text('accent_color').default('#3b82f6'),
  createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { mode: 'date' })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

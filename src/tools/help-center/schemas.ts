import { z } from "zod";
import { AccountIdSchema, ResponseFormatSchema } from "../../schemas/common.js";

export const PortalSlugPathSchema = AccountIdSchema.extend({
  portal_slug: z
    .string()
    .describe("The portal slug. Use the slug, not the numeric portal ID."),
});

export const PortalBodySchema = z
  .object({
    color: z.string().optional(),
    custom_domain: z.string().optional(),
    header_text: z.string().optional(),
    homepage_link: z.string().optional(),
    name: z.string().optional(),
    page_title: z.string().optional(),
    slug: z.string().optional(),
    archived: z.boolean().optional(),
    config: z.record(z.unknown()).optional(),
  })
  .strict();

export const CategoryBodySchema = z
  .object({
    name: z.string().optional(),
    description: z.string().optional(),
    position: z.number().int().optional(),
    slug: z.string().optional(),
    locale: z.string().optional(),
    icon: z.string().optional(),
    parent_category_id: z.number().int().optional(),
    associated_category_id: z.number().int().optional(),
  })
  .strict();

export const ArticleBodySchema = z
  .object({
    title: z.string().optional(),
    slug: z.string().optional(),
    position: z.number().int().optional(),
    content: z.string().optional(),
    description: z.string().optional(),
    category_id: z.number().int().optional(),
    author_id: z.number().int().optional(),
    associated_article_id: z.number().int().optional(),
    status: z.number().int().optional(),
    locale: z.string().optional(),
    meta: z.record(z.unknown()).optional(),
  })
  .strict();

export const AddNewPortalToAccountSchema = AccountIdSchema.merge(PortalBodySchema)
  .merge(ResponseFormatSchema)
  .strict();

export const GetPortalSchema = AccountIdSchema.merge(ResponseFormatSchema).strict();

export const GetPortalDetailsSchema = PortalSlugPathSchema.merge(ResponseFormatSchema).strict();

export const UpdatePortalToAccountSchema = PortalSlugPathSchema.merge(PortalBodySchema)
  .merge(ResponseFormatSchema)
  .strict();

export const AddNewCategoryToAccountSchema = PortalSlugPathSchema.merge(CategoryBodySchema)
  .merge(ResponseFormatSchema)
  .strict();

export const AddNewArticleToAccountSchema = PortalSlugPathSchema.merge(ArticleBodySchema)
  .merge(ResponseFormatSchema)
  .strict();

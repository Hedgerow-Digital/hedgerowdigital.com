import { defineField, defineType } from 'sanity';

/**
 * A field note.
 *
 * Every field here is read by the site's GROQ query in src/lib/sanity.ts.
 * If you add a field, add it to that query too or the site will not see it.
 *
 * Only published documents reach the site — the build sends no token, so
 * drafts stay invisible by design.
 */
export const post = defineType({
  name: 'post',
  title: 'Field note',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (rule) => rule.required(),
    }),

    defineField({
      name: 'slug',
      title: 'URL slug',
      type: 'slug',
      description: 'The address of the note: /field-notes/<slug>/',
      options: { source: 'title', maxLength: 96 },
      validation: (rule) => rule.required(),
    }),

    defineField({
      name: 'publishDate',
      title: 'Published',
      type: 'datetime',
      description: 'Shown on the note and used to order the feed, newest first.',
      initialValue: () => new Date().toISOString(),
      validation: (rule) => rule.required(),
    }),

    defineField({
      name: 'excerpt',
      title: 'Excerpt',
      type: 'text',
      rows: 3,
      description:
        'One or two sentences. Shown on the index, in the RSS feed, and as the ' +
        'description search engines use when no SEO description is set.',
      validation: (rule) => rule.max(300),
    }),

    defineField({
      name: 'coverImage',
      title: 'Cover image',
      type: 'image',
      options: { hotspot: true },
      fields: [
        defineField({
          name: 'alt',
          title: 'Alt text',
          type: 'string',
          description:
            'Describe the image for screen readers. Do not repeat the title.',
          validation: (rule) => rule.required(),
        }),
        defineField({
          name: 'caption',
          title: 'Caption',
          type: 'string',
          description: 'Optional. Shown under the image.',
        }),
      ],
    }),

    defineField({
      name: 'author',
      title: 'Author',
      type: 'object',
      fields: [
        defineField({ name: 'name', title: 'Name', type: 'string' }),
        defineField({
          name: 'bio',
          title: 'Short bio',
          type: 'text',
          rows: 3,
          description: 'Shown in the byline box at the foot of the note.',
        }),
      ],
    }),

    defineField({
      name: 'tags',
      title: 'Tags',
      type: 'array',
      of: [{ type: 'string' }],
      options: { layout: 'tags' },
    }),

    defineField({
      name: 'body',
      title: 'Body',
      type: 'array',
      description: 'The note itself.',
      of: [
        {
          type: 'block',
          // These must stay in step with src/components/PortableText.astro.
          // Anything it does not recognise is skipped rather than rendered.
          styles: [
            { title: 'Normal', value: 'normal' },
            { title: 'Heading', value: 'h2' },
            { title: 'Subheading', value: 'h3' },
            { title: 'Pull quote', value: 'blockquote' },
          ],
          lists: [
            { title: 'Bulleted', value: 'bullet' },
            { title: 'Numbered', value: 'number' },
          ],
          marks: {
            decorators: [
              { title: 'Bold', value: 'strong' },
              { title: 'Italic', value: 'em' },
              { title: 'Code', value: 'code' },
            ],
            annotations: [
              {
                name: 'link',
                title: 'Link',
                type: 'object',
                fields: [
                  {
                    name: 'href',
                    title: 'URL',
                    type: 'url',
                    validation: (rule: any) =>
                      rule.uri({ scheme: ['http', 'https', 'mailto'] }),
                  },
                ],
              },
            ],
          },
        },
        {
          type: 'image',
          options: { hotspot: true },
          fields: [
            defineField({
              name: 'alt',
              title: 'Alt text',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'caption',
              title: 'Caption',
              type: 'string',
            }),
          ],
        },
      ],
    }),

    defineField({
      name: 'seo',
      title: 'SEO overrides',
      type: 'object',
      description: 'Optional. Leave blank to use the title and excerpt.',
      options: { collapsible: true, collapsed: true },
      fields: [
        defineField({ name: 'title', title: 'Title', type: 'string' }),
        defineField({
          name: 'description',
          title: 'Description',
          type: 'text',
          rows: 2,
        }),
      ],
    }),
  ],

  orderings: [
    {
      title: 'Newest first',
      name: 'publishDateDesc',
      by: [{ field: 'publishDate', direction: 'desc' }],
    },
  ],

  preview: {
    select: { title: 'title', date: 'publishDate', media: 'coverImage' },
    prepare({ title, date, media }) {
      return {
        title,
        subtitle: date ? new Date(date).toISOString().slice(0, 10) : 'No date',
        media,
      };
    },
  },
});

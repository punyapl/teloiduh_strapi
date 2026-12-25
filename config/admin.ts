import type { Core } from '@strapi/strapi';

const getPreviewPathname = (uid: string, { locale, document }: any): string | null => {
  const { slug } = document;

  switch (uid) {
    case 'api::news-article.news-article':
      return slug ? `/news/${slug}` : '/news';
    case 'api::promotion.promotion':
      return slug ? `/promo/${slug}` : '/promo';
    case 'api::vacancy.vacancy':
      return slug ? `/vacancy/${slug}` : '/vacancy';
    case 'api::specialist.specialist':
      return document.misId ? `/specialists/${document.misId}` : null;
    default:
      return null;
  }
};

const config = ({ env }) => {
  const clientUrl = env('CLIENT_URL');
  const previewSecret = env('PREVIEW_SECRET');

  return {
    auth: {
      secret: env('ADMIN_JWT_SECRET'),
    },
    apiToken: {
      salt: env('API_TOKEN_SALT'),
    },
    transfer: {
      token: {
        salt: env('TRANSFER_TOKEN_SALT'),
      },
    },
    secrets: {
      encryptionKey: env('ENCRYPTION_KEY'),
    },
    flags: {
      nps: env.bool('FLAG_NPS', true),
      promoteEE: env.bool('FLAG_PROMOTE_EE', true),
      docLinks: env.bool('FLAG_DOC_LINKS', true),
    },
    preview: {
      enabled: true,
      config: {
        allowedOrigins: clientUrl,
        async handler(uid, { documentId, locale, status }) {
          const document = await strapi.documents(uid).findOne({ documentId });
          const pathname = getPreviewPathname(uid, { locale, document });

          if (!pathname) return null;

          const params = new URLSearchParams({
            path: pathname,
            secret: previewSecret,
            status, // 'draft' | 'published'
          });

          return `${clientUrl}/preview?${params}`;
        },
      },
    },
  };
};

// const config = ({ env }: Core.Config.Shared.ConfigParams): Core.Config.Admin => ({
//   auth: {
//     secret: env('ADMIN_JWT_SECRET'),
//   },
//   apiToken: {
//     salt: env('API_TOKEN_SALT'),
//   },
//   transfer: {
//     token: {
//       salt: env('TRANSFER_TOKEN_SALT'),
//     },
//   },
//   secrets: {
//     encryptionKey: env('ENCRYPTION_KEY'),
//   },
//   flags: {
//     nps: env.bool('FLAG_NPS', true),
//     promoteEE: env.bool('FLAG_PROMOTE_EE', true),
//     docLinks: env.bool('FLAG_DOC_LINKS', true),
//   },
// });

export default config;

import type { Core } from '@strapi/strapi';
import { errors } from '@strapi/utils';
import { revokePublicReadPermissions } from './utils/revokePublicReadPermissions';

const SPECIALIST_UID = 'api::specialist.specialist';

type SpecialistData = {
  fullName?: unknown;
  position?: unknown;
  education?: unknown;
  accreditations?: unknown;
  workSchedule?: unknown;
  receptionHours?: unknown;
  documents?: unknown;
};

const hasText = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

const hasRichText = (value: unknown): value is string => {
  if (typeof value !== 'string') return false;

  const text = value
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;|&#160;|&#xa0;/gi, '')
    .trim();

  return text.length > 0;
};

const hasDate = (value: unknown): value is string =>
  typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value) && !Number.isNaN(Date.parse(value));

/**
 * Страховка для обязательного минимума по приказу № 118н.
 * Штатные required/min проверяют поля, но не ловят пустые строки,
 * rich text из одних тегов и неполные записи компонента аккредитации.
 */
const assertSpecialistReadyForPublish = (data: SpecialistData) => {
  const missing: string[] = [];

  if (!hasText(data.fullName)) missing.push('ФИО');
  if (!hasText(data.position)) missing.push('должность');
  if (!hasRichText(data.education)) missing.push('сведения об образовании');
  if (!hasText(data.workSchedule)) missing.push('график работы');
  if (!hasText(data.receptionHours)) missing.push('часы приёма');

  const accreditations = Array.isArray(data.accreditations) ? data.accreditations : [];
  if (accreditations.length === 0) {
    missing.push('аккредитация или сертификат (минимум одна запись)');
  }

  if (missing.length > 0) {
    throw new errors.ValidationError(
      `Опубликовать карточку врача нельзя: не заполнено — ${missing.join(', ')}.`
    );
  }

  for (const item of accreditations) {
    if (!item || typeof item !== 'object') {
      throw new errors.ValidationError(
        'Опубликовать карточку врача нельзя: запись об аккредитации или сертификате заполнена неверно.'
      );
    }

    const accreditation = item as Record<string, unknown>;
    const validType =
      accreditation.type === 'accreditation' || accreditation.type === 'certificate';

    if (!validType || !hasText(accreditation.specialty) || !hasDate(accreditation.validUntil)) {
      throw new errors.ValidationError(
        'Опубликовать карточку врача нельзя: у каждой записи об аккредитации или сертификате должны быть заполнены тип, специальность и срок действия.'
      );
    }
  }

  const documents = Array.isArray(data.documents) ? data.documents : [];

  for (const item of documents) {
    if (!item || typeof item !== 'object') continue;

    const mime = (item as Record<string, unknown>).mime;
    const isAllowed = typeof mime === 'string' && (mime.startsWith('image/') || mime === 'application/pdf');

    if (!isAllowed) {
      throw new errors.ValidationError(
        'Опубликовать карточку врача нельзя: в поле «Документы» можно прикреплять только изображения и PDF.'
      );
    }
  }
};

export default {
  /**
   * An asynchronous register function that runs before
   * your application is initialized.
   *
   * This gives you an opportunity to extend code.
   */
  register(/* { strapi }: { strapi: Core.Strapi } */) {},

  /**
   * An asynchronous bootstrap function that runs before
   * your application gets started.
   *
   * This gives you an opportunity to set up your data model,
   * run jobs, or perform some special logic.
   */
  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    const revokedPermissions = await revokePublicReadPermissions(strapi);
    if (revokedPermissions > 0) {
      strapi.log.info(
        `Отозвано публичных прав чтения Strapi: ${revokedPermissions}`,
      );
    }

    strapi.documents.use(async (ctx, next) => {
      const context = ctx as unknown as {
        uid: string;
        action: string;
        params: Record<string, any>;
      };

      if (context.uid !== SPECIALIST_UID) {
        return next();
      }

      if (context.action === 'publish') {
        const documentId = context.params?.documentId;

        if (documentId) {
          const draft = await strapi.documents(SPECIALIST_UID).findOne({
            documentId,
            status: 'draft',
            populate: { accreditations: true, documents: true } as any,
          });

          if (draft) {
            assertSpecialistReadyForPublish(draft as SpecialistData);
          }
        }
      } else if (
        (context.action === 'create' || context.action === 'update') &&
        context.params?.status === 'published'
      ) {
        let effectiveData = context.params?.data ?? {};

        if (context.action === 'update' && context.params?.documentId) {
          const draft = await strapi.documents(SPECIALIST_UID).findOne({
            documentId: context.params.documentId,
            status: 'draft',
            populate: { accreditations: true, documents: true } as any,
          });

          if (draft) {
            effectiveData = { ...draft, ...effectiveData };
          }
        }

        assertSpecialistReadyForPublish(effectiveData as SpecialistData);
      }

      return next();
    });
  },
};

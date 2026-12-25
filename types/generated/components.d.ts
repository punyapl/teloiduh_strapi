import type { Schema, Struct } from '@strapi/strapi';

export interface DocumentsDocumentCard extends Struct.ComponentSchema {
  collectionName: 'components_documents_document_cards';
  info: {
    displayName: 'document-card';
    icon: 'file';
  };
  attributes: {
    category: Schema.Attribute.String & Schema.Attribute.Required;
    date: Schema.Attribute.Date & Schema.Attribute.Required;
    file: Schema.Attribute.Media<'files'> & Schema.Attribute.Required;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SpecialistAccreditation extends Struct.ComponentSchema {
  collectionName: 'components_specialist_accreditations';
  info: {
    displayName: '\u0410\u043A\u043A\u0440\u0435\u0434\u0438\u0442\u0430\u0446\u0438\u044F \u0438\u043B\u0438 \u0441\u0435\u0440\u0442\u0438\u0444\u0438\u043A\u0430\u0442';
    icon: 'certificate';
  };
  attributes: {
    specialty: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 1;
      }>;
    type: Schema.Attribute.Enumeration<['accreditation', 'certificate']> &
      Schema.Attribute.Required;
    validUntil: Schema.Attribute.Date & Schema.Attribute.Required;
  };
}

declare module '@strapi/strapi' {
  export namespace Public {
    export interface ComponentSchemas {
      'documents.document-card': DocumentsDocumentCard;
      'specialist.accreditation': SpecialistAccreditation;
    }
  }
}

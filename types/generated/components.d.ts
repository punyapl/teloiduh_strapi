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

declare module '@strapi/strapi' {
  export module Public {
    export interface ComponentSchemas {
      'documents.document-card': DocumentsDocumentCard;
    }
  }
}

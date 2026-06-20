import type { Schema, Struct } from '@strapi/strapi';

export interface DocumentsDocumentCard extends Struct.ComponentSchema {
  collectionName: 'components_documents_document_cards';
  info: {
    displayName: 'document-card';
    icon: 'file';
  };
  attributes: {
    category: Schema.Attribute.String;
    date: Schema.Attribute.Date;
    file: Schema.Attribute.Media<'files'>;
    title: Schema.Attribute.String;
  };
}

declare module '@strapi/strapi' {
  export module Public {
    export interface ComponentSchemas {
      'documents.document-card': DocumentsDocumentCard;
    }
  }
}

import type { StrapiApp } from '@strapi/strapi/admin';
import TiDLogo from "./extensions/TiDLogo.png";
import favicon from "./extensions/favicon.png";

export default {
  config: {
    auth: {
      logo: TiDLogo,
    },
    head: {
      favicon: favicon,
    },
    menu: {
      logo: TiDLogo,
    },
    locales: ['ru',],
  },
  bootstrap(app: StrapiApp) {
    console.log(app);
  },
};

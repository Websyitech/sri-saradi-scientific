import type { NextConfig } from "next";
import orientFiltrParts from "./public/us-lab-filters/skus.json";

const nextConfig: NextConfig = {
  basePath: '',
  async redirects() {
    return [
      // "Resources" is a menu heading with no page of its own; open its first item.
      { source: '/resources', destination: '/catalogue', permanent: false },
      // Old site product URLs were /product/<catalogNumber>; the new site uses /products/<catalogNumber>.
      { source: '/product/:catalog', destination: '/products/:catalog', permanent: true },
      // Orient Filtr parts have their own page with full details; keep one URL per part.
      ...orientFiltrParts.map(({ id }) => ({ source: `/products/${id}`, destination: `/orient-filtr/${id}`, permanent: true })),
      // Redirect /kit-products/* to /lab-consumables/*
      {
        source: '/kit-products/:slug*',
        destination: '/lab-consumables/:slug*',
        permanent: true,
      },
    ];
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '150mb',
    },
  },
};

export default nextConfig;

/** The GraphQL endpoint: VITE_API_URL, or /graphql on this origin behind the proxy. */
export const API_URL: string = import.meta.env.VITE_API_URL || '/graphql';

/** Sent to the gateway as x-graphql-client-name. */
export const CLIENT_NAME = 'webshop-admin';

/** The shop, for the link in the header: VITE_SHOP_URL, or the shop's dev server. */
export const SHOP_URL: string = import.meta.env.VITE_SHOP_URL || 'http://localhost:3000';

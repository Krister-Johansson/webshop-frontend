import { ApolloClient, ApolloLink, HttpLink, InMemoryCache } from '@apollo/client';
import { RetryLink } from '@apollo/client/link/retry';
import { ApolloProvider } from '@apollo/client/react';
import { type ReactNode, useState } from 'react';

/**
 * Only queries are sent again after a network error. A mutation that failed on the way back may
 * already have run, and sending it again could, for example, place a second order.
 */
const retryLink = new RetryLink({
  attempts: {
    max: 3,
    retryIf: (error, operation) => !!error && String(operation.operationType) === 'query',
  },
});

export type ApolloClientOptions = {
  /** The GraphQL endpoint, such as /graphql behind the dev proxy or nginx. */
  uri: string;
  /** Sent as x-graphql-client-name, so the gateway can tell the apps apart. */
  clientName: string;
};

export function createApolloClient({ uri, clientName }: ApolloClientOptions) {
  return new ApolloClient({
    // The SPA shell is rendered once at build time; it must not fetch.
    ssrMode: typeof window === 'undefined',
    link: ApolloLink.from([
      retryLink,
      new HttpLink({ uri, headers: { 'x-graphql-client-name': clientName } }),
    ]),
    cache: new InMemoryCache({
      typePolicies: {
        // Addresses have no id; a newer copy replaces the fields it has.
        ShippingAddress: { merge: true },
        DeliveryAddress: { merge: true },
      },
    }),
  });
}

/** One Apollo client for the app's lifetime. */
export function WebshopApolloProvider({
  children,
  ...options
}: ApolloClientOptions & { children: ReactNode }) {
  const [client] = useState(() => createApolloClient(options));
  return <ApolloProvider client={client}>{children}</ApolloProvider>;
}

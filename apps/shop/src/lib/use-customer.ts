import { useQuery } from '@apollo/client/react';
import { CustomersDocument } from '@/gql-types/graphql';
import { useStoredValue } from './stored-value';
import { customerStore } from './stores';

/**
 * The customer My orders lists and checkout starts with: the saved choice, or the first customer until
 * someone picks one.
 */
export function useCurrentCustomer() {
  const savedId = useStoredValue(customerStore);
  const query = useQuery(CustomersDocument);
  const customers = query.data?.customers ?? [];
  const customer = customers.find((entry) => entry.id === savedId) ?? customers[0];
  return {
    customer,
    customers,
    loading: query.loading && !query.data,
    error: query.error,
    setCustomerId: (id: string) => customerStore.set(id),
  };
}

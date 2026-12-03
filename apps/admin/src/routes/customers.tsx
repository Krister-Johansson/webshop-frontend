import { useMutation, useQuery } from '@apollo/client/react';
import { createFileRoute } from '@tanstack/react-router';
import {
  buttonPrimary,
  DataTable,
  EmptyState,
  ErrorNotice,
  FormDialog,
  formatDateTime,
  PageHeader,
  TableSkeleton,
  Td,
  TextField,
  Th,
} from '@webshop/ui';
import { Plus, Users } from 'lucide-react';
import { AdminCreateCustomerDocument, AdminCustomersDocument } from '@/gql-types/graphql';
import { text } from '@/lib/forms';

export const Route = createFileRoute('/customers')({
  head: () => ({ meta: [{ title: 'Customers · Norrstig admin' }] }),
  component: CustomersPage,
});

function CustomersPage() {
  const { data, loading, error } = useQuery(AdminCustomersDocument, {
    fetchPolicy: 'cache-and-network',
  });
  const customers = data?.customers;

  return (
    <>
      <PageHeader
        title="Customers"
        description="Everyone the shop can act for. The shop has no sign-in."
        count={customers ? { value: customers.length, label: 'customers' } : undefined}
        actions={<CreateCustomerDialog />}
      />
      {error && <ErrorNotice title="Could not load the customers">{error.message}</ErrorNotice>}
      {!customers ? (
        loading && <TableSkeleton label="Loading the customers" columns={5} />
      ) : (
        <DataTable
          caption="Customers"
          empty={
            customers.length === 0 && <EmptyState bare icon={Users} title="No customers yet" />
          }
          head={
            <>
              <Th>Name</Th>
              <Th className="hidden @xl:table-cell">Email</Th>
              <Th className="hidden @3xl:table-cell">Address</Th>
              <Th className="w-24 text-right">Orders</Th>
              <Th className="hidden @2xl:table-cell">Created</Th>
            </>
          }
        >
          {customers.map((customer) => (
            <tr key={customer.id}>
              <Td className="truncate font-medium">{customer.name}</Td>
              <Td className="hidden truncate @xl:table-cell">{customer.email}</Td>
              <Td className="hidden truncate text-muted-foreground @3xl:table-cell">
                {customer.street}, {customer.postalCode} {customer.city}, {customer.country}
              </Td>
              <Td className="text-right tabular-nums">{customer.orders.length}</Td>
              <Td className="hidden text-muted-foreground @2xl:table-cell">
                {formatDateTime(customer.createdAt)}
              </Td>
            </tr>
          ))}
        </DataTable>
      )}
    </>
  );
}

function CreateCustomerDialog() {
  const [createCustomer] = useMutation(AdminCreateCustomerDocument, {
    refetchQueries: [AdminCustomersDocument],
  });
  return (
    <FormDialog
      trigger={{
        label: (
          <>
            <Plus aria-hidden />
            Create customer
          </>
        ),
        className: buttonPrimary,
      }}
      title="Create customer"
      submitLabel="Create customer"
      onSubmit={async (values) => {
        await createCustomer({
          variables: {
            input: {
              name: text(values, 'name'),
              email: text(values, 'email'),
              street: text(values, 'street'),
              postalCode: text(values, 'postalCode'),
              city: text(values, 'city'),
              country: text(values, 'country').toUpperCase() || 'SE',
            },
          },
        });
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Name" name="name" required />
        <TextField label="Email" name="email" type="email" required />
        <TextField label="Street" name="street" required className="sm:col-span-2" />
        <TextField label="Postal code" name="postalCode" required />
        <TextField label="City" name="city" required />
        <TextField
          label="Country"
          name="country"
          required
          defaultValue="SE"
          maxLength={2}
          hint="Two-letter code, such as SE."
        />
      </div>
    </FormDialog>
  );
}

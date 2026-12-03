import { useMutation, useQuery } from '@apollo/client/react';
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import {
  BlockSkeleton,
  BRAND_NAME,
  buttonPrimary,
  card,
  cn,
  EmptyState,
  ErrorNotice,
  errorMessage,
  Money,
  PageHeader,
  ProductImage,
  SelectField,
  Spinner,
  TextField,
} from '@webshop/ui';
import { Lock, ShoppingBag } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import {
  CatalogItemsDocument,
  CreateCustomerDocument,
  CustomersDocument,
  PlaceOrderDocument,
} from '@/gql-types/graphql';
import { priceCart } from '@/lib/cart';
import { customerStore, useCart } from '@/lib/stores';
import { useCurrentCustomer } from '@/lib/use-customer';

export const Route = createFileRoute('/checkout')({
  head: () => ({ meta: [{ title: `Checkout · ${BRAND_NAME}` }] }),
  component: CheckoutPage,
});

/** The customer choice for someone who is not in the list yet. */
const NEW_CUSTOMER = 'new';

type Address = { name: string; street: string; postalCode: string; city: string; country: string };

const EMPTY_ADDRESS: Address = { name: '', street: '', postalCode: '', city: '', country: 'SE' };

/** Countries to ship to. Deliveries books parcels in the Nordics only, so DE and US fail. */
const COUNTRIES = [
  { code: 'SE', name: 'Sweden' },
  { code: 'NO', name: 'Norway' },
  { code: 'DK', name: 'Denmark' },
  { code: 'FI', name: 'Finland' },
  { code: 'DE', name: 'Germany' },
  { code: 'US', name: 'United States' },
];

/** A select of countries; a saved country not in the list stays selectable. */
function CountryField({
  name,
  defaultValue = 'SE',
  disabled,
}: {
  name: string;
  defaultValue?: string;
  disabled?: boolean;
}) {
  const known = COUNTRIES.some((country) => country.code === defaultValue);
  return (
    <SelectField label="Country" name={name} defaultValue={defaultValue} disabled={disabled}>
      {!known && <option value={defaultValue}>{defaultValue}</option>}
      {COUNTRIES.map((country) => (
        <option key={country.code} value={country.code}>
          {country.name} ({country.code})
        </option>
      ))}
    </SelectField>
  );
}

const readAddress = (form: FormData, prefix: string): Address => {
  const get = (key: string) => String(form.get(`${prefix}${key}`) ?? '').trim();
  return {
    name: get('name'),
    street: get('street'),
    postalCode: get('postalCode'),
    city: get('city'),
    country: get('country').toUpperCase() || 'SE',
  };
};

function CheckoutPage() {
  const navigate = useNavigate();
  const cart = useCart();
  const current = useCurrentCustomer();
  const items = useQuery(CatalogItemsDocument, { fetchPolicy: 'cache-and-network' });
  const [createCustomer, created] = useMutation(CreateCustomerDocument, {
    refetchQueries: [CustomersDocument],
  });
  const [placeOrder, placed] = useMutation(PlaceOrderDocument);
  const [choice, setChoice] = useState<string>();
  const [error, setError] = useState<string>();

  const selected = choice ?? current.customer?.id ?? NEW_CUSTOMER;
  const customer = current.customers.find((entry) => entry.id === selected);
  const priced = priceCart(cart.lines, items.data?.items ?? []);
  const pending = created.loading || placed.loading;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(undefined);
    const form = new FormData(event.currentTarget);
    try {
      let customerId = customer?.id;
      let shippingAddress = readAddress(form, 'ship-');
      if (!customer) {
        const details = readAddress(form, 'new-');
        const result = await createCustomer({
          variables: {
            input: { ...details, email: String(form.get('new-email') ?? '').trim() },
          },
        });
        customerId = result.data?.createCustomer.id;
        if (!customerId) throw new Error('The new customer was not saved.');
        // Shop as the new customer from now on, also if placing the order fails below.
        customerStore.set(customerId);
        setChoice(customerId);
        shippingAddress = details;
      }
      if (!customerId) throw new Error('Pick a customer.');
      // My orders lists the orders of the customer who checked out last.
      customerStore.set(customerId);
      const result = await placeOrder({
        variables: {
          input: {
            customerId,
            shippingAddress,
            lines: cart.lines.map(({ itemId, quantity }) => ({ itemId, quantity })),
          },
        },
      });
      const orderId = result.data?.placeOrder.id;
      if (!orderId) throw new Error('The order was not placed.');
      cart.clear();
      await navigate({ to: '/orders/$orderId', params: { orderId } });
    } catch (caught) {
      setError(errorMessage(caught));
    }
  };

  if (cart.lines.length === 0) {
    return (
      <>
        <PageHeader title="Checkout" />
        <EmptyState
          icon={ShoppingBag}
          title="Your cart is empty"
          action={
            <Link to="/" className={buttonPrimary}>
              Go to the shop
            </Link>
          }
        >
          Add something to the cart before you check out.
        </EmptyState>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Checkout" description="Who the order is for and where it goes." />
      {(current.error || items.error) && (
        <ErrorNotice title="Could not load the checkout">
          {(current.error ?? items.error)?.message}
        </ErrorNotice>
      )}
      {current.loading || (items.loading && !items.data) ? (
        <BlockSkeleton label="Loading the checkout" lines={6} />
      ) : (
        <form onSubmit={submit} className="grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
          <div className="flex min-w-0 flex-col gap-6">
            <fieldset className={cn(card, 'flex flex-col gap-4 p-5')}>
              <legend className="float-left mb-1 font-semibold text-[15px] tracking-tight">
                Customer
              </legend>
              <SelectField
                label="Customer"
                name="customer"
                value={selected}
                onChange={(event) => setChoice(event.target.value)}
                disabled={pending}
              >
                {current.customers.map((entry) => (
                  <option key={entry.id} value={entry.id}>
                    {entry.name} ({entry.email})
                  </option>
                ))}
                <option value={NEW_CUSTOMER}>New customer</option>
              </SelectField>
              {!customer && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField label="Name" name="new-name" required autoComplete="name" />
                  <TextField
                    label="Email"
                    name="new-email"
                    type="email"
                    required
                    autoComplete="email"
                  />
                  <TextField
                    label="Street"
                    name="new-street"
                    required
                    autoComplete="street-address"
                    className="sm:col-span-2"
                  />
                  <TextField
                    label="Postal code"
                    name="new-postalCode"
                    required
                    autoComplete="postal-code"
                  />
                  <TextField label="City" name="new-city" required autoComplete="address-level2" />
                  <CountryField name="new-country" />
                </div>
              )}
            </fieldset>
            <fieldset className={cn(card, 'flex flex-col gap-4 p-5')}>
              <legend className="float-left mb-1 font-semibold text-[15px] tracking-tight">
                Shipping address
              </legend>
              {customer ? (
                // Keyed by customer, so picking another customer fills in their address.
                <AddressFields
                  key={customer.id}
                  prefix="ship-"
                  defaults={customer}
                  disabled={pending}
                />
              ) : (
                <p className="clear-both text-muted-foreground text-sm">
                  The order ships to the new customer's address.
                </p>
              )}
            </fieldset>
          </div>
          <section
            aria-labelledby="order-summary"
            className={cn(card, 'flex flex-col gap-4 p-5 lg:sticky lg:top-24')}
          >
            <h2 id="order-summary" className="font-semibold text-[15px] tracking-tight">
              Order summary
            </h2>
            <ul className="flex flex-col gap-3 text-sm">
              {priced.lines.map((line) => {
                const name = line.item?.name ?? 'Item no longer sold';
                return (
                  <li key={line.itemId} className="flex items-center gap-3">
                    <div className="relative shrink-0">
                      <ProductImage
                        src={line.item?.imageUrl}
                        name={name}
                        className="size-14 rounded-lg"
                      />
                      <span className="absolute -top-1.5 -right-1.5 inline-flex size-5 items-center justify-center rounded-full bg-foreground font-medium text-[11px] text-background tabular-nums">
                        {line.quantity}
                      </span>
                    </div>
                    <span className="min-w-0 flex-1 truncate font-medium">{name}</span>
                    <Money cents={line.totalCents} />
                  </li>
                );
              })}
            </ul>
            <dl className="flex flex-col gap-2 border-t pt-4 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Shipping</dt>
                <dd>Free</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="font-medium">Total</dt>
                <dd className="font-semibold text-xl">
                  <Money cents={priced.subtotalCents} />
                </dd>
              </div>
            </dl>
            {!priced.canOrder && (
              <p className="text-status-fail text-xs">
                Some items are not available in that quantity.{' '}
                <Link to="/cart" className="underline">
                  Review the cart
                </Link>
                .
              </p>
            )}
            {error && <ErrorNotice title="The order was not placed">{error}</ErrorNotice>}
            <button
              type="submit"
              disabled={pending || !priced.canOrder}
              className={cn(buttonPrimary, 'h-11 w-full text-[15px]')}
            >
              {pending ? <Spinner /> : <Lock aria-hidden />}
              Place order
            </button>
            <p className="text-center text-muted-foreground text-xs">
              The amount is reserved now and charged when the parcel ships.
            </p>
          </section>
        </form>
      )}
    </>
  );
}

/** Name and address fields, filled in from `defaults` and free to change. */
function AddressFields({
  prefix,
  defaults = EMPTY_ADDRESS,
  disabled,
}: {
  prefix: string;
  defaults?: Address;
  disabled?: boolean;
}) {
  return (
    <div className="clear-both grid gap-4 sm:grid-cols-2">
      <TextField
        label="Name"
        name={`${prefix}name`}
        defaultValue={defaults.name}
        required
        disabled={disabled}
        autoComplete="shipping name"
        className="sm:col-span-2"
      />
      <TextField
        label="Street"
        name={`${prefix}street`}
        defaultValue={defaults.street}
        required
        disabled={disabled}
        autoComplete="shipping street-address"
        className="sm:col-span-2"
      />
      <TextField
        label="Postal code"
        name={`${prefix}postalCode`}
        defaultValue={defaults.postalCode}
        required
        disabled={disabled}
        autoComplete="shipping postal-code"
      />
      <TextField
        label="City"
        name={`${prefix}city`}
        defaultValue={defaults.city}
        required
        disabled={disabled}
        autoComplete="shipping address-level2"
      />
      <CountryField name={`${prefix}country`} defaultValue={defaults.country} disabled={disabled} />
    </div>
  );
}

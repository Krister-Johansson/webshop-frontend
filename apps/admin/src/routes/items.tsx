import { useMutation, useQuery } from '@apollo/client/react';
import { createFileRoute } from '@tanstack/react-router';
import {
  buttonOutline,
  buttonPrimary,
  buttonSmall,
  CheckboxField,
  chip,
  cn,
  DataTable,
  EmptyState,
  ErrorNotice,
  FormDialog,
  Money,
  oreToKronorInput,
  PageHeader,
  ProductImage,
  StatusBadge,
  TableSkeleton,
  Td,
  TextAreaField,
  TextField,
  Th,
} from '@webshop/ui';
import { Boxes, CircleCheck, CircleSlash, Package, Pencil, Plus } from 'lucide-react';
import {
  type AdminItemFragment,
  AdminItemsDocument,
  CreateItemDocument,
  SetItemStockDocument,
  UpdateItemDocument,
} from '@/gql-types/graphql';
import { count, priceInOre, text } from '@/lib/forms';

export const Route = createFileRoute('/items')({
  head: () => ({ meta: [{ title: 'Items · Norrstig admin' }] }),
  component: ItemsPage,
});

function ItemsPage() {
  const { data, loading, error } = useQuery(AdminItemsDocument, {
    fetchPolicy: 'cache-and-network',
  });
  const items = data?.items;

  return (
    <>
      <PageHeader
        title="Items"
        description="The catalog, inactive items included. Inactive items are hidden from the shop."
        count={items ? { value: items.length, label: 'items' } : undefined}
        actions={<CreateItemDialog />}
      />
      {error && <ErrorNotice title="Could not load the items">{error.message}</ErrorNotice>}
      {!items ? (
        loading && <TableSkeleton label="Loading the items" columns={7} />
      ) : (
        <DataTable
          caption="Items"
          empty={
            items.length === 0 && (
              <EmptyState bare icon={Package} title="No items yet">
                Create the first item for the shop.
              </EmptyState>
            )
          }
          head={
            <>
              <Th className="hidden w-28 @5xl:table-cell">SKU</Th>
              <Th>Name</Th>
              <Th className="w-28 text-right">Price</Th>
              <Th className="w-20 text-right">Stock</Th>
              <Th className="hidden w-24 text-right @4xl:table-cell">Reserved</Th>
              <Th className="w-24 text-right">Available</Th>
              <Th className="hidden w-28 @3xl:table-cell">Active</Th>
              <Th className="w-56">
                <span className="sr-only">Actions</span>
              </Th>
            </>
          }
        >
          {items.map((item) => (
            <tr key={item.id}>
              <Td className="hidden @5xl:table-cell">
                <span className={chip}>{item.sku}</span>
              </Td>
              <Td>
                <div className="flex min-w-0 items-center gap-3">
                  <ProductImage
                    src={item.imageUrl}
                    name={item.name}
                    className="size-10 shrink-0 rounded-md"
                  />
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate font-medium">{item.name}</span>
                    <span className="font-mono text-muted-foreground text-xs @5xl:hidden">
                      {item.sku}
                    </span>
                  </div>
                </div>
              </Td>
              <Td className="text-right">
                <Money cents={item.priceCents} />
              </Td>
              <Td className="text-right tabular-nums">{item.stock}</Td>
              <Td className="hidden text-right text-muted-foreground tabular-nums @4xl:table-cell">
                {item.reserved}
              </Td>
              <Td
                className={cn(
                  'text-right tabular-nums',
                  item.available <= 0 && 'font-medium text-status-fail',
                )}
              >
                {item.available}
              </Td>
              <Td className="hidden @3xl:table-cell">
                {item.active ? (
                  <StatusBadge tone="pass" label="Active" icon={CircleCheck} />
                ) : (
                  <StatusBadge tone="neutral" label="Inactive" icon={CircleSlash} />
                )}
              </Td>
              <Td>
                <div className="flex justify-end gap-2">
                  <SetStockDialog item={item} />
                  <EditItemDialog item={item} />
                </div>
              </Td>
            </tr>
          ))}
        </DataTable>
      )}
    </>
  );
}

function CreateItemDialog() {
  const [createItem] = useMutation(CreateItemDocument, { refetchQueries: [AdminItemsDocument] });
  return (
    <FormDialog
      trigger={{
        label: (
          <>
            <Plus aria-hidden />
            Create item
          </>
        ),
        className: buttonPrimary,
      }}
      title="Create item"
      description="The item goes on sale in the shop right away."
      submitLabel="Create item"
      onSubmit={async (values) => {
        await createItem({
          variables: {
            input: {
              sku: text(values, 'sku'),
              name: text(values, 'name'),
              description: text(values, 'description'),
              priceCents: priceInOre(values, 'price'),
              imageUrl: text(values, 'imageUrl') || null,
              stock: count(values, 'stock', 'Stock'),
            },
          },
        });
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="SKU" name="sku" required placeholder="MUG-013" />
        <TextField label="Name" name="name" required />
        <TextAreaField label="Description" name="description" className="sm:col-span-2" />
        <TextField
          label="Price (kr)"
          name="price"
          required
          inputMode="decimal"
          placeholder="149,00"
        />
        <TextField label="Stock" name="stock" type="number" min={0} defaultValue={0} required />
        <TextField
          label="Image URL"
          name="imageUrl"
          placeholder="/images/items/mug-001.jpg"
          className="sm:col-span-2"
        />
      </div>
    </FormDialog>
  );
}

function EditItemDialog({ item }: { item: AdminItemFragment }) {
  const [updateItem] = useMutation(UpdateItemDocument);
  return (
    <FormDialog
      trigger={{
        label: (
          <>
            <Pencil aria-hidden />
            Edit
          </>
        ),
        ariaLabel: `Edit ${item.name}`,
        className: cn(buttonOutline, buttonSmall),
      }}
      title={`Edit ${item.name}`}
      description={`SKU ${item.sku}.`}
      submitLabel="Save"
      onSubmit={async (values) => {
        await updateItem({
          variables: {
            id: item.id,
            input: {
              name: text(values, 'name'),
              description: text(values, 'description'),
              priceCents: priceInOre(values, 'price'),
              imageUrl: text(values, 'imageUrl') || null,
              active: values.get('active') === 'on',
            },
          },
        });
      }}
    >
      <TextField label="Name" name="name" required defaultValue={item.name} />
      <TextAreaField label="Description" name="description" defaultValue={item.description} />
      <TextField
        label="Price (kr)"
        name="price"
        required
        inputMode="decimal"
        defaultValue={oreToKronorInput(item.priceCents)}
      />
      <TextField
        label="Image URL"
        name="imageUrl"
        placeholder="/images/items/mug-001.jpg"
        defaultValue={item.imageUrl ?? ''}
      />
      <CheckboxField
        label="Active (for sale in the shop)"
        name="active"
        defaultChecked={item.active}
      />
    </FormDialog>
  );
}

function SetStockDialog({ item }: { item: AdminItemFragment }) {
  const [setItemStock] = useMutation(SetItemStockDocument);
  return (
    <FormDialog
      trigger={{
        label: (
          <>
            <Boxes aria-hidden />
            Set stock
          </>
        ),
        ariaLabel: `Set stock of ${item.name}`,
        className: cn(buttonOutline, buttonSmall),
      }}
      title={`Set stock of ${item.name}`}
      description={`How many are on the shelf, reserved units included. ${item.reserved} are reserved by placed orders.`}
      submitLabel="Set stock"
      onSubmit={async (values) => {
        await setItemStock({ variables: { id: item.id, stock: count(values, 'stock', 'Stock') } });
      }}
    >
      <TextField
        label="Stock"
        name="stock"
        type="number"
        min={0}
        required
        defaultValue={item.stock}
      />
    </FormDialog>
  );
}

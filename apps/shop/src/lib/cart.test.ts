import {
  addToCart,
  type CartLine,
  cartCount,
  MAX_QUANTITY,
  parseCart,
  priceCart,
  removeFromCart,
  setLineQuantity,
} from './cart';

const mug = { id: 'mug', name: 'Enamel mug', priceCents: 14900, available: 38 };
const map = { id: 'map', name: 'Trail map set', priceCents: 19900, available: 2 };

describe('addToCart', () => {
  it('adds a new line and adds up repeated items', () => {
    let cart: CartLine[] = [];
    cart = addToCart(cart, 'mug');
    cart = addToCart(cart, 'map', 2);
    cart = addToCart(cart, 'mug', 3);
    expect(cart).toEqual([
      { itemId: 'mug', quantity: 4 },
      { itemId: 'map', quantity: 2 },
    ]);
  });

  it('stops at what is in stock', () => {
    expect(addToCart([{ itemId: 'map', quantity: 1 }], 'map', 5, 2)).toEqual([
      { itemId: 'map', quantity: 2 },
    ]);
  });

  it('adds nothing when the item is out of stock', () => {
    expect(addToCart([], 'tent', 1, 0)).toEqual([]);
  });

  it('caps a line at the maximum quantity', () => {
    expect(addToCart([], 'mug', 500)).toEqual([{ itemId: 'mug', quantity: MAX_QUANTITY }]);
  });

  it('does not change the cart it was given', () => {
    const cart = [{ itemId: 'mug', quantity: 1 }];
    addToCart(cart, 'mug');
    expect(cart).toEqual([{ itemId: 'mug', quantity: 1 }]);
  });
});

describe('setLineQuantity and removeFromCart', () => {
  const cart = [
    { itemId: 'mug', quantity: 2 },
    { itemId: 'map', quantity: 1 },
  ];

  it('sets a quantity', () => {
    expect(setLineQuantity(cart, 'mug', 5)).toEqual([
      { itemId: 'mug', quantity: 5 },
      { itemId: 'map', quantity: 1 },
    ]);
  });

  it('takes the line out at 0 or below, or when not a number', () => {
    expect(setLineQuantity(cart, 'mug', 0)).toEqual([{ itemId: 'map', quantity: 1 }]);
    expect(setLineQuantity(cart, 'mug', Number.NaN)).toEqual([{ itemId: 'map', quantity: 1 }]);
  });

  it('ignores an item that is not in the cart', () => {
    expect(setLineQuantity(cart, 'tent', 3)).toEqual(cart);
  });

  it('removes a line', () => {
    expect(removeFromCart(cart, 'map')).toEqual([{ itemId: 'mug', quantity: 2 }]);
  });
});

describe('parseCart', () => {
  it('keeps valid lines and merges repeated items', () => {
    expect(
      parseCart([
        { itemId: 'mug', quantity: 1 },
        { itemId: 'mug', quantity: 2 },
        { itemId: 'map', quantity: 1.7 },
      ]),
    ).toEqual([
      { itemId: 'mug', quantity: 3 },
      { itemId: 'map', quantity: 1 },
    ]);
  });

  it('drops what is not a cart line', () => {
    expect(parseCart({ itemId: 'mug' })).toEqual([]);
    expect(parseCart(null)).toEqual([]);
    expect(
      parseCart([
        { itemId: '', quantity: 1 },
        { itemId: 'mug', quantity: 0 },
        { itemId: 'mug', quantity: '2' },
        'mug',
      ]),
    ).toEqual([]);
  });
});

describe('cartCount', () => {
  it('adds up the quantities', () => {
    expect(cartCount([])).toBe(0);
    expect(
      cartCount([
        { itemId: 'mug', quantity: 2 },
        { itemId: 'map', quantity: 3 },
      ]),
    ).toBe(5);
  });
});

describe('priceCart', () => {
  it('prices each line and the subtotal from the live items', () => {
    const priced = priceCart(
      [
        { itemId: 'mug', quantity: 2 },
        { itemId: 'map', quantity: 1 },
      ],
      [mug, map],
    );
    expect(priced.lines.map((line) => line.totalCents)).toEqual([29800, 19900]);
    expect(priced.subtotalCents).toBe(49700);
    expect(priced.canOrder).toBe(true);
  });

  it('leaves out items no longer sold and blocks the order', () => {
    const priced = priceCart(
      [
        { itemId: 'mug', quantity: 1 },
        { itemId: 'gone', quantity: 1 },
      ],
      [mug],
    );
    expect(priced.lines[1]?.item).toBeUndefined();
    expect(priced.subtotalCents).toBe(14900);
    expect(priced.canOrder).toBe(false);
  });

  it('says how many are missing when the cart holds more than is in stock', () => {
    const priced = priceCart([{ itemId: 'map', quantity: 3 }], [map]);
    expect(priced.lines[0]?.shortBy).toBe(1);
    expect(priced.canOrder).toBe(false);
  });

  it('cannot order an empty cart', () => {
    expect(priceCart([], [mug]).canOrder).toBe(false);
  });
});

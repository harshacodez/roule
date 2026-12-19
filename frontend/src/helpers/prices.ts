interface Product {
  price: number
  name: string
  type: string
}

export const products: Product[] = [
  {
    price: 300,
    name: 'Lava',
    type: 'dice',
  },
  {
    price: 300,
    name: 'Valentine',
    type: 'dice',
  },
  {
    price: 300,
    name: 'Forest',
    type: 'dice',
  },
  {
    price: 300,
    name: 'Cyberpunk',
    type: 'dice',
  },
  {
    price: 300,
    name: 'Wood',
    type: 'dice',
  },
]

export function getPrice(name: string) {
  const product = products.find((product) => product.name.toLowerCase() === name.toLowerCase())
  return product?.price
}

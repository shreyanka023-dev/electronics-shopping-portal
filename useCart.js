import { useState } from "react";

// Use in one parent component and pass values down as props
export default function useCart() {
  const [items, setItems] = useState([]);

  const add = (product) =>
    setItems((prev) =>
      prev.some((i) => i.id === product.id)
        ? prev.map((i) => (i.id === product.id ? { ...i, qty: i.qty + 1 } : i))
        : [...prev, { ...product, qty: 1 }]
    );

  const remove = (id) => setItems((prev) => prev.filter((i) => i.id !== id));

  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);

  return { items, add, remove, total };
}

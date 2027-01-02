import React from "react";
import ProductCard from "./ProductCard";

export default function ProductGrid({ products = [] }) {
 return (
    <div className="grid catalog-grid catalog-grid-products gap-6">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

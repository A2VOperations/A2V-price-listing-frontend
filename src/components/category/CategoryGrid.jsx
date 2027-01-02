import React from "react";
import CategoryCard from "./CategoryCard";

export default function CategoryGrid({ categories = [] }) {
 return (
    <div className="grid catalog-grid gap-6">
      {categories.map((category) => (
        <CategoryCard key={category.id} category={category} />
      ))}
    </div>
  );
}

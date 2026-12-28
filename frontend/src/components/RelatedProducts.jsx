import React, { useContext, useMemo } from 'react';
import { ShopContext } from '../context/ShopContext';
import Title from './Title';
import ProductItem from './ProductItem';

const RelatedProducts = ({ category, subCategory, currentProductId }) => {
  const { products } = useContext(ShopContext);

  const related = useMemo(() => {
    if (!Array.isArray(products) || products.length === 0) return [];

    const others = products.filter((item) => item._id !== currentProductId);
    const exactMatch = others.filter(
      (item) =>
        item.category === category &&
        (!subCategory || item.subCategory === subCategory)
    );

    if (exactMatch.length >= 4) {
      return exactMatch.slice(0, 4);
    }

    const sameCategory = others.filter(
      (item) =>
        item.category === category &&
        !exactMatch.some((m) => m._id === item._id)
    );
    const combined = [...exactMatch, ...sameCategory];

    if (combined.length >= 4) {
      return combined.slice(0, 4);
    }

    const fallback = others.filter(
      (item) => !combined.some((m) => m._id === item._id)
    );
    return [...combined, ...fallback].slice(0, 4);
  }, [products, category, subCategory, currentProductId]);

  if (related.length === 0) return null;

  return (
    <section className="mt-16 pt-10 border-t border-gray-200">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
        <div className="text-2xl sm:text-3xl">
          <Title text1={'RELATED'} text2={'PRODUCTS'} />
        </div>
        <p className="text-xs sm:text-sm text-gray-500 -mt-2 sm:mt-0">
          Customers who viewed this item also explored
        </p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
        {related.map((item) => (
          <ProductItem
            key={item._id}
            id={item._id}
            name={item.name}
            price={item.price}
            image={item.image}
            sizes={item.sizes}
            bestseller={item.bestseller}
            discount={item.discount}
          />
        ))}
      </div>
    </section>
  );
};

export default RelatedProducts;

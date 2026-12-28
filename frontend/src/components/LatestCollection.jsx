import React, { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShopContext } from '../context/ShopContext';
import Title from './Title';
import ProductItem from './ProductItem';

const LatestCollection = () => {
  const { products } = useContext(ShopContext);
  const [latestProducts, setLatestProducts] = useState([]);

  useEffect(() => {
    setLatestProducts(products.slice(0, 8));
  }, [products]);

  return (
    <section className="my-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
        <div>
          <div className="text-2xl sm:text-3xl">
            <Title text1={'LATEST'} text2={'COLLECTIONS'} />
          </div>
          <p className="text-sm text-gray-500 -mt-1.5">
            Freshly dropped styles crafted for comfort, durability, and effortless looks.
          </p>
        </div>
        <Link
          to="/collection"
          className="self-start sm:self-auto text-xs sm:text-sm font-semibold text-gray-900 border-b border-gray-900 pb-0.5 hover:text-gray-600 hover:border-gray-600 transition-colors"
        >
          View All Products →
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
        {latestProducts.map((item) => (
          <ProductItem
            key={item._id}
            id={item._id}
            image={item.image}
            name={item.name}
            price={item.price}
            sizes={item.sizes}
            bestseller={item.bestseller}
            discount={item.discount}
          />
        ))}
      </div>
    </section>
  );
};

export default LatestCollection;

import React, { useContext, useEffect } from 'react'
import { ShopContext } from '../context/ShopContext'
import Title from './Title';
import ProductItem from './ProductItem';
import { useState } from 'react';


const LatestCollection = () => {
    const { products } = useContext(ShopContext);
    const [LatestProducts,SetLatestProducts]= useState([])
    useEffect(()=>{
        SetLatestProducts(products.slice(0,12))

    },[])
  return (
    <div className='my-10'>
        <div className='text-center py-8 text-3xl'>
            <Title text1={'LATEST'} text2={'COLLECTIONS'}/>
            <p className='w-3/4 m-auto text-sm md:text-base text-gray-600'>Small dumy text to print </p>
        </div>
              <div className='grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4'>
            {
              LatestProducts.map((item,index) => ( 
                <ProductItem key={index} id={item._id} image={item.image} name={item.name} price={item.price}/>
              
              ))
              
            } 
              
            
            </div>
        

    </div>
  )
}

export default LatestCollection

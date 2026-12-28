import React, { useContext, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { ShopContext } from '../context/ShopContext';
import { assets } from '../assets/frontend_assets/assets';

const Product = () => {
  const{productId}=useParams();
  const{products,currency}=useContext(ShopContext)
  const[productData,setProductData]=useState(false)
  const[image,setImage]=useState('')
  const fetchProductData=async()=>{
    await products.map((item)=>{
      if(item._id === productId){
        setProductData(item)
        setImage(item.image[0])
        return null
      }
    })
  }
  useEffect(()=>{
    fetchProductData()
  },[productId,products])

  return productData ? (
    <div className='pt-20 bg-white rounded-xl max-w-6xl mx-auto  border-gray-200'>
      <div className='flex flex-col lg:flex-row'>
        {/* Thumbnails */}
        <div className='flex lg:flex-col gap-2 lg:gap-3 items-center lg:items-start p-2 bg-gray-50 rounded-lg'>
          {productData.image.map((item, index) => (
            <img
              onClick={() => setImage(item)}
              src={item}
              key={index}
              className={`w-16 h-16 object-contain border-2 rounded-lg cursor-pointer mb-2 lg:mb-0 ${image === item ? 'border-blue-500' : 'border-gray-200'}`}
              alt='thumbnail'
            />
          ))}
        </div>
        {/* Main Image */}
        <div className='flex justify-center items-center lg:w-1/2 bg-gray-50 rounded-lg p-6'>
          <img className='w-full max-w-md h-auto object-contain rounded-lg' src={image} alt='main product' />
        </div>
        {/* Product Info */}
        <div className='flex-1 flex flex-col justify-center lg:pl-10 p-4'>
          <h1 className='font-semibold text-3xl mb-4 text-gray-800'>{productData.name}</h1>
          <div className='flex items-center gap-1 mb-4'>
            <img src={assets.star_icon} className='w-5 h-5' />
            <img src={assets.star_icon} className='w-5 h-5' />
            <img src={assets.star_icon} className='w-5 h-5' />
            <img src={assets.star_icon} className='w-5 h-5' />
            <img src={assets.star_dull_icon} className='w-5 h-5' />
            <span className='pl-2 text-gray-600 text-sm'>(122 reviews)</span>
          </div>
          <p className='text-2xl font-bold text-blue-600 mb-4'>{currency}{productData.price}</p>
          <p className='text-gray-600 mb-6'>{productData.description}</p>
          <div className='flex gap-2 mb-4'>
            {productData.sizes && productData.sizes.map((size, idx) => (
              <span key={idx} className='px-3 py-1 border rounded-full text-sm font-medium text-gray-700 bg-gray-100'>{size}</span>
            ))}
          </div>
          <button className='bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg shadow transition-all duration-200 w-fit'>Add to Cart</button>
        </div>
      </div>
    </div>
  ): 
  <div className='opacity-1'>

  </div>
}

export default Product

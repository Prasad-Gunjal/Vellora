import React from 'react'
import Title from '../components/Title'
import { assets } from '../assets/frontend_assets/assets'
import NewsLetterBox from '../components/NewsLetterBox'
const Contact = () => {
  return (
    <div>
      <div className='text-center text-2xl pt-10 border-t'>
          <Title text1={'CONTACT'} text2={'US'}/>
      </div>
      <div className='my-10 flex flex-col justify-center md:flex-row gap-10 mb-18'>
        <img className='w-1/3 md:max-w-[480px]' src={assets.contact_img} alt="" />
        <div className='flex flex-col justify-center items-start gap-6'>
          <p className='font-semibold text-xl text-gray-600'>Our Store</p>
          <p className='text-gray-500'>54709 Willims station <br />Suit 350,Washignton,USA </p>
          <p className='text-gray-500'>Tel:(415)-555-102 <br />Email:e@123.com</p>
          <p className='font-semibold text-gray-600 text-xl'>Careers at forever</p>
          <p className='text-gray-500'>Learn More About Our Team And Job Opening</p>
          <button className='border border-black px-8 py-4 text-sm hover:bg-black hover:text-white transition-all duration-500 '>Explore Jobs</button>
        </div>

      </div>
      <NewsLetterBox/>
    </div>
  )
}

export default Contact

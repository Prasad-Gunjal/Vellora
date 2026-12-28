import React from 'react'
import { assets } from '../assets/frontend_assets/assets';  

const OurPolicy = () => {
  return (
    <div className='flex flex-col sm:flex-row justify-around text-center  py-20 text-xs sm:text-sm md:text:base'>
        <div>
            <img src={assets.exchange_icon} alt="" className='m-auto mb-5 w-12' />
            <p className='font-semibold'>Easy Exchange Policy</p>
            <p className='text-gray-400'>We Offer Hassle Free exchange Policy</p>
        </div>

        <div>
            <img src={assets.quality_icon} alt="" className='m-auto mb-5 w-12' />
            <p className='font-semibold'>7 days return  Policy</p>
            <p className='text-gray-400'>We Provide 7 days return Policy</p>
        </div>
        <div>
            <img src={assets.support_img} alt="" className='m-auto mb-5 w-12' />
            <p className='font-semibold'>Best Customer support</p>
            <p className='text-gray-400'>We Provide 24/7 customer support</p>
        </div>
    </div>
  )
}

export default OurPolicy

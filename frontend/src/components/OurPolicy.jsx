import React from 'react';
import { assets } from '../assets/frontend_assets/assets';

const policies = [
  {
    icon: assets.exchange_icon,
    title: 'Easy Exchange Policy',
    desc: 'Hassle-free size and style exchanges on eligible orders.',
  },
  {
    icon: assets.quality_icon,
    title: '7-Day Replacement',
    desc: 'Quick return or replacement within 7 days of delivery.',
  },
  {
    icon: assets.support_img,
    title: '24/7 Customer Support',
    desc: 'Friendly assistance whenever you need help with an order.',
  },
];

const OurPolicy = () => {
  return (
    <section className="my-16 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
      {policies.map((item) => (
        <div
          key={item.title}
          className="bg-gray-50 border border-gray-200 rounded-2xl p-7 text-center hover:border-gray-400 transition-colors"
        >
          <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-white border border-gray-200 flex items-center justify-center shadow-2xs">
            <img src={item.icon} alt={item.title} className="w-7 h-7 object-contain" />
          </div>
          <p className="font-semibold text-base text-gray-900">{item.title}</p>
          <p className="text-xs sm:text-sm text-gray-500 mt-1.5 leading-relaxed">
            {item.desc}
          </p>
        </div>
      ))}
    </section>
  );
};

export default OurPolicy;

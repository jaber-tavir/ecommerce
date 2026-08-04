import React from 'react';
import { siteData } from '../data/siteData';

const Promotions = () => {
  return (
    <section aria-labelledby="promotions-heading" className='mt-6'>
      <h2 id="promotions-heading" className="sr-only">Our Promotions</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {siteData.promotions.map((promo) => (
          <a
            key={promo.id}
            href={promo.link}
            className="block relative rounded-2xl overflow-hidden group"
          >
            <img
              src={promo.image}
              alt={promo.title}
              loading="lazy"
              decoding="async"
              className="w-full h-64 object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="absolute bottom-0 left-0 p-6">
              <h3 className="text-2xl font-bold text-white">{promo.title}</h3>
              <p className="text-white/90 mt-1">{promo.subtitle}</p>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
};

export default Promotions;

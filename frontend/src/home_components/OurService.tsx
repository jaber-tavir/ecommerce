import React from "react";

const OurService = () => {
  const services = [
    {
      id: 1,
      title: "Free Shipping",
      sub_title: "On order over $49.00",
      image: "https://demo.wpthemego.com/themes/sw_xtore6/wp-content/uploads/2024/06/policy-6-11.png",
      bgColor: "bg-[#fff7e6]",
    },
    {
      id: 2,
      title: "Money Back",
      sub_title: "30 days money back",
      image: "https://demo.wpthemego.com/themes/sw_xtore6/wp-content/uploads/2024/06/policy-6-12.png",
      bgColor: "bg-[#fff7e6]",
    },
    {
      id: 3,
      title: "Online Support",
      sub_title: "Support online 24h on day",
      image: "https://demo.wpthemego.com/themes/sw_xtore6/wp-content/uploads/2024/06/policy-6-13.png",
      bgColor: "bg-[#fff7e6]",
    },
    {
      id: 4,
      title: "Gift Promotion",
      sub_title: "On order over $99.00",
      image: "https://demo.wpthemego.com/themes/sw_xtore6/wp-content/uploads/2024/06/policy-6-14.png",
      bgColor: "bg-[#fff7e6]",
    },
  ];

  return (
    <div className="grid grid-cols-12 gap-4 pt-6 md:px-0">
      {services.map((service) => (
        <div
          key={service.id}
          className={`col-span-12 md:col-span-3 flex bg-white hover:bg-[#ff9900] transition duration-300 rounded-xl shadow-sm p-4 md:p-2 items-center space-x-4`}
        >
          {/* Image with colored circle */}
          <figure
            className={`flex-shrink-0 w-16 h-16 ${service.bgColor} rounded-full flex items-center justify-center`}
          >
            <img
              src={service.image}
              alt={service.sub_title}
              className="w-10 h-10"
              loading="lazy"
              decoding="async"
            />
          </figure>

          {/* Content */}
          <div className="flex flex-col">
            <h3 className="text-base md:text-medium font-semibold">{service.title}</h3>
            <p className="text-sm text-gray-600">{service.sub_title}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default OurService;

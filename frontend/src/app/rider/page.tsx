"use client";
import { useEffect, useState } from "react";
import { getCookie } from "cookies-next";
import { toast } from "react-toastify";

export default function RiderHome() {
    const [isLoaded, setIsLoaded] = useState(true);
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState(null);

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        const timeoutId = setTimeout(async () => {
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/riders/fetch/me-rider`,
                    {
                        method: "GET",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${getCookie("token")}`,
                        },
                        signal: controller.signal,
                    },
                );

                const data = await res.json();
                if (!res.ok) throw new Error(`${data.message}`);

                console.log('vvvvvvv',data);
                setData(data)

            } catch (err: any) {
                if (err.name !== "AbortError") {
                    toast.error("Failed to fetch requests");
                }
            } finally {
                setLoading(false);
            }
        }, 300);

        return () => {
            clearTimeout(timeoutId);
            controller.abort();
        };
    }, [isLoaded]);

      console.log('222vvvvvvv',data?.pending_order?.length);

    return (
        <div className='card'>
            <div className='row card-body'>
                <strong>📊 Pickup</strong>
                
            

                {/* Pending Deliveries - Clock/Pending Icon */}
                <div className='col-sm-3 mt-3'>
                    <div
                        style={{
                            backgroundImage:
                                "linear-gradient(to top, #88d3ce 0%, #6e45e2 100%)",
                            padding: "20px",
                        }}
                        className='dashboard-box xbg-white xh-220px overflow-hidden'>
                        <div className='d-flex flex-column justify-content-between h-100'>
                            <div className='d-flex justify-content-between'>
                                <div>
                                    <h1 className='fs-30 fw-600 text-light mb-1'>
                                        {data?.pending_order?.length || 0}
                                    </h1>
                                    <h3 className='fs-13 fw-600 mb-0 text-light'>Pending</h3>
                                </div>
                                <div className='mt-2'>
                                    {/* Clock/Pending Icon */}
                                    <svg
                                        xmlns='http://www.w3.org/2000/svg'
                                        width='48'
                                        height='48'
                                        viewBox='0 0 32 32'
                                        fill='none'
                                        stroke='#ffffff'
                                        strokeWidth='1.5'
                                    >
                                        <circle cx='16' cy='16' r='14' />
                                        <polyline points='16 8 16 16 21 19' />
                                        <line x1='16' y1='16' x2='16' y2='24' />
                                    </svg>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

  {/* Total Received */}
                <div className='col-sm-3 mt-3'>
                    <div
                        style={{
                            backgroundImage:
                                "linear-gradient(-60deg, #ff5858 0%, #f09819 100%)",
                            padding: "20px",
                        }}
                        className='dashboard-box xbg-white xh-220px overflow-hidden'>
                        <div className='d-flex flex-column justify-content-between h-100'>
                            <div className='d-flex justify-content-between'>
                                <div>
                                    <h1 className='fs-30 fw-600 text-light mb-1'>
                                         {data?.received_order?.length || 0}
                                    </h1>
                                    <h3 className='fs-13 fw-600 text-light mb-0'>Received</h3>
                                </div>
                                <div className='mt-2'>
                                    {/* Money/Dollar Icon */}
                                  <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        width="48"
                                        height="48"
                                        viewBox="0 0 32 32"
                                        fill="none"
                                        stroke="#ffffff"
                                        stroke-width="2"
                                        stroke-linecap="round"
                                        stroke-linejoin="round"
                                        >
                                        <path d="M4 14h6l2 3h8l2-3h6v10H4z" />
                                        <path d="M16 4v10" />
                                        <path d="M12 10l4 4 4-4" />
                                        </svg>

                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                
                {/* Completed Deliveries - Checkmark Icon */}
                <div className='col-sm-3 mt-3'>
                    <div
                        style={{
                            backgroundImage:
                                "linear-gradient(to top, #4481eb 0%, #04befe 100%)",
                            padding: "20px",
                        }}
                        className='dashboard-box xbg-white xh-220px overflow-hidden'>
                        <div className='d-flex flex-column justify-content-between h-100'>
                            <div className='d-flex justify-content-between'>
                                <div>
                                    <h1 className='fs-30 fw-600 text-light mb-1'>
                                        {data?.complete?.length || 0}
                                    </h1>
                                    <h3 className='fs-13 fw-600 text-light mb-0'>
                                        Completed
                                    </h3>
                                </div>
                                <div className='mt-2'>
                                    {/* Checkmark/Completed Icon */}
                                    <svg
                                        xmlns='http://www.w3.org/2000/svg'
                                        width='48'
                                        height='48'
                                        viewBox='0 0 32 32'
                                        fill='none'
                                        stroke='#ffffff'
                                        strokeWidth='1.5'
                                    >
                                        <circle cx='16' cy='16' r='14' />
                                        <polyline points='10 16 14 20 22 12' />
                                    </svg>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

              

                

            </div>

        <div className="row card-body">
  <strong className="mb-2 d-block">📊 Delivery</strong>

  {/* Card Component */}
  {[
    {
      title: "Today's Delivery",
      value: data?.today_delivery || 0,
      gradient: "linear-gradient(to right, #ec77ab 0%, #7873f5 100%)",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 32 32" fill="none" stroke="#fff" strokeWidth="1.5">
          <rect x="6" y="14" width="20" height="10" rx="1" />
          <polyline points="6 14 12 8 20 8 26 14" />
          <circle cx="10" cy="22" r="2" />
          <circle cx="22" cy="22" r="2" />
        </svg>
      ),
    },
    {
      title: "Assign",
      value: data?.assigned || 0,
      gradient: "linear-gradient(to top, #88d3ce 0%, #6e45e2 100%)",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 32 32" fill="none" stroke="#fff" strokeWidth="1.5">
          <circle cx="16" cy="16" r="14" />
          <polyline points="16 8 16 16 21 19" />
        </svg>
      ),
    },
    {
      title: "On The Way",
      value: data?.on_the_way || 0,
      gradient: "linear-gradient(-60deg, #ff5858 0%, #f09819 100%)",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 32 32" fill="none" stroke="#fff" strokeWidth="2">
          <path d="M4 14h6l2 3h8l2-3h6v10H4z" />
          <path d="M16 4v10" />
        </svg>
      ),
    },
    {
      title: "Cancelled",
      value: data?.cancelled || 0,
      gradient: "linear-gradient(to top, #ff0844 0%, #ffb199 100%)",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 32 32" fill="none" stroke="#fff" strokeWidth="1.5">
          <circle cx="16" cy="16" r="14" />
          <line x1="10" y1="10" x2="22" y2="22" />
          <line x1="22" y1="10" x2="10" y2="22" />
        </svg>
      ),
    },
    {
      title: "Delivered",
      value: data?.delivered || 0,
      gradient: "linear-gradient(to top, #4481eb 0%, #04befe 100%)",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 32 32" fill="none" stroke="#fff" strokeWidth="1.5">
          <circle cx="16" cy="16" r="14" />
          <polyline points="10 16 14 20 22 12" />
        </svg>
      ),
    },
  ].map((item, i) => (
    <div className="col-sm-3 mt-3" key={i}>
      <div
        className="dashboard-box xh-220px overflow-hidden"
        style={{ backgroundImage: item.gradient, padding: "20px", color: "#fff" }}
      >
        <div className="d-flex justify-content-between align-items-center h-100">
          <div>
            <h1 className="fs-30 fw-600 mb-1">{item.value}</h1>
            <h3 className="fs-13 fw-600 mb-0">{item.title}</h3>
          </div>
          <div className="opacity-75">{item.icon}</div>
        </div>
      </div>
    </div>
  ))}
</div>

    </div>
    );
}
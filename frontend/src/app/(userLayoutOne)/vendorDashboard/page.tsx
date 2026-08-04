"use client";
import React, { useState, useEffect, useCallback, useMemo } from 'react';
// For icons used in the sidebar and components
import {
    LayoutDashboard,
    ShoppingCart,
    Package,
    CreditCard,
    Settings,
    LogOut,
    ChevronLeft,
    Search,
    Download,
    Upload,
    X,
    Lock
} from 'lucide-react';
import Footer from '../components/layout/Footer';
import { useTheme } from '../hooks/useTheme';
import Header from '../components/layout/Header';




const fetchData = async (endpoint, options = {}) => {
    // Simulate network delay and use the local mock structure (no actual fetch needed in this runtime environment)
    await new Promise(resolve => setTimeout(resolve, 300));

    // NOTE: In a real environment, you would use: 
    // const response = await fetch(`${API_BASE_URL}/${endpoint}`, options);
    // return response.json();

    // Since we are generating a single-file, runnable app without a running backend,
    // we will manually run the mock services to get the data structure.

    const MockDataService = {
        // Data matching the NestJS MockDataService 
        getDashboardMetrics: () => ({
            totalRevenue: '$26,362', totalOrders: '1,234', customers: '782',
            salesOverview: [
                { month: 'Jan', value: 2000 }, { month: 'Feb', value: 1500 }, { month: 'Mar', value: 5000 },
                { month: 'Apr', value: 3500 }, { month: 'May', value: 4200 }, { month: 'Jun', value: 4000 },
                { month: 'Jul', value: 5500 }, { month: 'Aug', value: 4100 },
            ],
            topProducts: [
                { rank: 1, name: 'iPhone 17 Pro Max', sales: '234 sales', revenue: '$3,362.00' },
                { rank: 2, name: 'Wool mouliné jacket', sales: '234 sales', revenue: '$3,362.00' },
                { rank: 3, name: 'iPhone 17 Pro Max', sales: '234 sales', revenue: '$3,362.00' },
                { rank: 4, name: 'iPhone 17 Pro Max', sales: '234 sales', revenue: '$3,362.00' },
                { rank: 5, name: 'iPhone 17 Pro Max', sales: '234 sales', revenue: '$3,362.00' },
            ],
        }),
        getStoreSettings: () => ({
            storeName: 'GUCCI', vendorId: '#VD4212', email: 'store@gucci.com', phone: '+1 3252 4141341',
            description: 'Welcome to Fashion Store! We offer the latest trends in clothing, footwear, and accessories. Quality products at affordable prices.',
            address: '123 Fashion Ave, New York, NY 10001', city: 'Manchester', zip: '+1 3252 4141341',
        }),
        getPaymentSettings: () => ({
            methods: [
                { id: 'node_meta', name: 'Node Meta', description: 'Accept credit cards and digital wallets', active: true },
                { id: 'paypal', name: 'PayPal', description: 'Accept PayPal payments', active: true },
                { id: 'bank_transfer', name: 'Bank Transfer', description: 'Direct bank transfers', active: false },
                { id: 'cod', name: 'Cash on Delivery', description: 'Payment upon delivery', active: true },
            ],
            payoutDetails: {
                accountName: 'GUCCI', accountNumber: '**********1412', routingNumber: '3412412', schedule: 'Weekly',
            },
        }),
        getOrders: () => [
            { id: '1', customer: 'Gucci', orderNumber: 'Order#Meta31241251', date: '24/11/2025, 11:25 AM', totalPayment: '$3,362.00', status: 'Delivered' },
            { id: '2', customer: 'Louis Vuitton', orderNumber: 'Order#Meta31241251', date: '24/11/2025, 11:25 AM', totalPayment: '$3,362.00', status: 'In Transit' },
            { id: '3', customer: 'Balenciaga', orderNumber: 'Order#Meta31241251', date: '24/11/2025, 11:25 AM', totalPayment: '$3,362.00', status: 'Cancelled' },
            { id: '4', customer: 'Gucci', orderNumber: 'Order#Meta31241251', date: '24/11/2025, 11:25 AM', totalPayment: '$3,362.00', status: 'Delivered' },
            { id: '5', customer: 'Louis Vuitton', orderNumber: 'Order#Meta31241251', date: '24/11/2025, 11:25 AM', totalPayment: '$3,362.00', status: 'In Transit' },
            { id: '6', customer: 'Balenciaga', orderNumber: 'Order#Meta31241251', date: '24/11/2025, 11:25 AM', totalPayment: '$3,362.00', status: 'Cancelled' },
            { id: '7', customer: 'Gucci', orderNumber: 'Order#Meta31241251', date: '24/11/2025, 11:25 AM', totalPayment: '$3,362.00', status: 'Delivered' },
            { id: '8', customer: 'Gucci', orderNumber: 'Order#Meta31241251', date: '24/11/2025, 11:25 AM', totalPayment: '$3,362.00', status: 'Delivered' },
        ],
        getProducts: () => [
            { id: '1', name: 'Gucci', category: 'Clothing', price: '$3,362.00', stock: 212, sales: 150, status: 'Delivered' },
            { id: '2', name: 'Louis Vuitton', category: 'Clothing', price: '$3,362.00', stock: 321, sales: 532, status: 'In Transit' },
            { id: '3', name: 'Balenciaga', category: 'Electronics', price: '$3,362.00', stock: 533, sales: 124, status: 'Cancelled' },
            { id: '4', name: 'Gucci', category: 'Shoes', price: '$3,362.00', stock: 53, sales: 12, status: 'Delivered' },
            { id: '5', name: 'Louis Vuitton', category: 'Jewellery', price: '$3,362.00', stock: 23, sales: 16, status: 'In Transit' },
            { id: '6', name: 'Balenciaga', category: 'Clothing', price: '$3,362.00', stock: 512, sales: 200, status: 'Cancelled' },
            { id: '7', name: 'Gucci', category: 'Shoes', price: '$3,362.00', stock: 42, sales: 10, status: 'Delivered' },
            { id: '8', name: 'Gucci', category: 'Jewellery', price: '$3,362.00', stock: 12, sales: 11, status: 'Delivered' },
        ],
    };

    switch (endpoint) {
        case 'dashboard/summary':
            return { ...MockDataService.getDashboardMetrics(), recentOrders: MockDataService.getOrders().slice(0, 3) };
        case 'orders':
            return MockDataService.getOrders();
        case 'products':
            return MockDataService.getProducts();
        case 'settings/store':
            return MockDataService.getStoreSettings();
        case 'settings/payment':
            return MockDataService.getPaymentSettings();
        case 'settings/store/patch': // Mock PATCH endpoint
            return { success: true, message: 'Store details updated successfully' };
        case 'settings/payment/methods/patch': // Mock PATCH endpoint
            return { success: true, message: 'Payment method status updated.' };
        default:
            return {};
    }
};


const StatusChip = ({ status }) => {
    const statusColors = {
        Delivered: 'bg-green-600 text-white',      // Matches green in image
        'In Transit': 'bg-sky-600 text-white',    // Matches blue in image
        Cancelled: 'bg-red-600 text-white',       // Matches red in image
    };

    return (
        <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusColors[status] || 'bg-gray-500 text-white'}`}>
            {status}
        </span>
    );
};

// Simple input component matching the dashboard's style
const DarkInput = ({ label, value, type = 'text', readOnly = false }) => (
    <div className="flex flex-col space-y-1">
        {label && <label className="text-sm text-gray-400 font-medium">{label}</label>}
        <input
            type={type}
            value={value}
            readOnly={readOnly}
            className={`bg-[#022c33] text-white border border-gray-700/50 p-3 rounded-xl focus:border-[#06b6d4] focus:ring-0 outline-none transition duration-150`}
        />
    </div>
);

// --- Tab Content Components ---

// 1. Dashboard Tab Content
const DashboardContent = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData('dashboard/summary').then(d => {
            setData(d);
            setLoading(false);
        });
    }, []);

    // Simple, hardcoded SVG chart data for visualization (no heavy chart library used)
    const renderChart = (chartData) => {
        if (!chartData || chartData.length === 0) return <div className="text-gray-500 p-4">No sales data available.</div>;
        const maxVal = Math.max(...chartData.map(d => d.value));
        const normalizedData = chartData.map(d => ({
            ...d,
            y: (d.value / maxVal) * 100, // Normalize to 0-100 for SVG
        }));

        const points = normalizedData.map((d, i) => `${i * (100 / (chartData.length - 1))} ${100 - d.y}`).join(' ');

        return (
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-40">
                <defs>
                    <linearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" style={{ stopColor: '#06b6d4', stopOpacity: 0.8 }} />
                        <stop offset="100%" style={{ stopColor: '#06b6d4', stopOpacity: 0.1 }} />
                    </linearGradient>
                </defs>

                {/* Area fill */}
                <polyline
                    fill="url(#gradient)"
                    stroke="none"
                    points={`0 100, ${points}, 100 100`}
                />

                {/* Line for Sales Overview */}
                <polyline
                    fill="none"
                    stroke="#06b6d4"
                    strokeWidth="1"
                    points={points}
                />

                {/* Line for a secondary metric, matching the image's red line */}
                <polyline
                    fill="none"
                    stroke="#ef4444"
                    strokeWidth="1"
                    points={'0 60, 14 70, 28 50, 42 65, 56 45, 70 55, 84 40, 100 50'}
                />

                {/* X-Axis Labels (Months) - Simplified */}
                {chartData.map((d, i) => (
                    <text
                        key={i}
                        x={i * (100 / (chartData.length - 1))}
                        y="105"
                        textAnchor="middle"
                        className="text-[4px] fill-gray-400"
                    >
                        {d.month}
                    </text>
                ))}
            </svg>
        );
    };

    const StatCard = ({ title, value }) => (
        <div className={`bg-[#022c33] p-6 rounded-xl shadow-lg`}>
            <p className="text-gray-400 text-sm font-medium">{title}</p>
            <h2 className="text-white text-3xl font-bold mt-1">{value}</h2>
        </div>
    );

    if (loading) return <LoadingScreen />;

    return (
        <div className="space-y-6 p-4 md:p-8">
            <h1 className="text-2xl font-semibold text-white">Vendor Dashboard</h1>
            <p className="text-gray-400 mb-6">Manage your store and track performance</p>

            {/* Top Metrics Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard title="Total Revenue" value={data.totalRevenue} />
                <StatCard title="Total Orders" value={data.totalOrders} />
                <StatCard title="Customers" value={data.customers} />
            </div>

            {/* Sales Overview and Top Products */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Sales Overview Chart */}
                <div className={`bg-[#022c33] p-6 rounded-xl shadow-lg lg:col-span-2`}>
                    <div className="flex justify-between items-center">
                        <h3 className="text-lg font-medium text-white">Sales Overview</h3>
                        <select className={`bg-[#022c33] text-gray-400 border border-gray-700/50 rounded-lg p-1 text-sm`}>
                            <option>Last 5 Months</option>
                            <option>Last 12 Months</option>
                        </select>
                    </div>
                    <div className="mt-4">
                        {renderChart(data.salesOverview)}
                    </div>
                </div>

                {/* Top Products List */}
                <div className={`bg-[#022c33] p-6 rounded-xl shadow-lg`}>
                    <h3 className="text-lg font-medium text-white mb-4">Top Products</h3>
                    <div className="space-y-3">
                        {data.topProducts.map(p => (
                            <div key={p.rank} className="flex justify-between items-center text-sm">
                                <div className="flex items-center space-x-2">
                                    <span className={`bg-[#06b6d4] w-5 h-5 flex items-center justify-center text-xs font-bold rounded-full text-black`}>{p.rank}</span>
                                    <div>
                                        <p className="text-white font-medium">{p.name}</p>
                                        <p className="text-gray-500 text-xs">{p.sales}</p>
                                    </div>
                                </div>
                                <p className="text-white font-medium">{p.revenue}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Recent Orders Table (re-uses Orders component logic for presentation) */}
            <div className={`bg-[#022c33] p-6 rounded-xl shadow-lg`}>
                <h3 className="text-xl font-medium text-white mb-4">Recent Orders</h3>
                <OrderTable data={data.recentOrders} isRecent={true} />
            </div>
        </div>
    );
};


// Shared Table Component for Orders and Products
const OrderTable = ({ data, isRecent = false }) => (
    <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-700">
            <thead className={`bg-[#06b6d4] text-black`}>
                <tr>
                    {['Customer', 'Order Number', 'Order Placed On', 'Total Payment', 'Status', 'Action'].map(header => (
                        <th key={header} scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider rounded-t-lg first:rounded-tl-lg last:rounded-tr-lg">
                            {header}
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody className="divide-y divide-gray-700/50">
                {data.map((order) => (
                    <tr key={order.id} className="text-white hover:bg-[#023c44] transition duration-150">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{order.customer}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">{order.orderNumber}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">{order.date}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">{order.totalPayment}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <StatusChip status={order.status} />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <button className={`text-[#06b6d4] text-sm hover:underline`}>View Details</button>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
);

// 2. Orders Tab Content
const OrdersContent = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData('orders').then(d => {
            setOrders(d);
            setLoading(false);
        });
    }, []);

    if (loading) return <LoadingScreen />;

    return (
        <div className="space-y-6 p-4 md:p-8">
            <h1 className="text-2xl font-semibold text-white">My Orders</h1>
            <p className="text-gray-400 mb-6">Track and manage your orders</p>

            <div className={`bg-[#022c33] p-6 rounded-xl shadow-lg`}>
                {/* Search & Export Row */}
                <div className="flex justify-between mb-4 space-x-4">
                    <div className="relative flex-grow max-w-sm">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-500" />
                        <input
                            type="text"
                            placeholder="Search Orders..."
                            className={`bg-[#022c33] text-white border border-[#06b6d4] pl-10 pr-4 py-2 rounded-xl w-full focus:outline-none`}
                        />
                    </div>
                    <button className={`bg-[#06b6d4] text-black font-semibold py-2 px-4 rounded-xl flex items-center space-x-2 hover:bg-[#06b6d4]/80`}>
                        <Download size={20} />
                        <span>Export</span>
                    </button>
                </div>

                <OrderTable data={orders} />
            </div>
        </div>
    );
};

// 3. Products Tab Content
const ProductTable = ({ data }) => (
    <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-700">
            <thead className={`bg-[#06b6d4] text-black`}>
                <tr>
                    {['Product', 'Category', 'Price', 'Stock', 'Sales', 'Status', 'Action'].map(header => (
                        <th key={header} scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider rounded-t-lg first:rounded-tl-lg last:rounded-tr-lg">
                            {header}
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody className="divide-y divide-gray-700/50">
                {data.map((product) => (
                    <tr key={product.id} className="text-white hover:bg-[#023c44] transition duration-150">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{product.name}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">{product.category}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">{product.price}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">{product.stock}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">{product.sales}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <StatusChip status={product.status} />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <button className={`text-[#06b6d4] text-sm hover:underline`}>View Details</button>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
);

const ProductsContent = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData('products').then(d => {
            setProducts(d);
            setLoading(false);
        });
    }, []);

    if (loading) return <LoadingScreen />;

    return (
        <div className="space-y-6 p-4 md:p-8">
            <h1 className="text-2xl font-semibold text-white">Products</h1>
            <p className="text-gray-400 mb-6">Manage your product inventory</p>

            <div className={`bg-[#022c33] p-6 rounded-xl shadow-lg`}>
                {/* Search & Export Row */}
                <div className="flex justify-between mb-4 space-x-4">
                    <div className="relative flex-grow max-w-sm">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-500" />
                        <input
                            type="text"
                            placeholder="Search Products..."
                            className={`bg-[#022c33] text-white border border-[#06b6d4] pl-10 pr-4 py-2 rounded-xl w-full focus:outline-none`}
                        />
                    </div>
                    <button className={`bg-[#06b6d4] text-black font-semibold py-2 px-4 rounded-xl flex items-center space-x-2 hover:bg-[#06b6d4]/80`}>
                        <Download size={20} />
                        <span>Export</span>
                    </button>
                </div>

                <ProductTable data={products} />
            </div>
        </div>
    );
};

// 4. Payment Tab Content
const PaymentMethodCard = ({ method, onToggle }) => (
    <div className={`bg-[#022c33] p-6 rounded-xl shadow-lg border border-gray-700/50`}>
        <div className="flex justify-between items-start">
            <div>
                <h3 className="text-xl font-bold text-white flex items-center space-x-2">
                    {/* Placeholder Icon - matching the Node Meta icon block */}
                    <div className={`bg-[#06b6d4] w-6 h-6 rounded-md flex items-center justify-center text-black font-extrabold text-xs`}>
                        {method.id === 'node_meta' ? 'NM' : (method.id === 'paypal' ? 'PP' : (method.id === 'cod' ? 'CD' : 'BT'))}
                    </div>
                    <span>{method.name}</span>
                </h3>
                <p className="text-gray-400 text-sm mt-1">{method.description}</p>
                <button className="mt-2 text-xs text-[#06b6d4] hover:underline">Configure Settings →</button>
            </div>

            {/* Custom Toggle Switch */}
            <div
                className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors ${method.active ? 'bg-[#06b6d4]' : 'bg-gray-600'}`}
                onClick={() => onToggle(method.id, !method.active)}
            >
                <div
                    className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${method.active ? 'translate-x-6' : 'translate-x-0'}`}
                ></div>
            </div>
        </div>
    </div>
);

const PaymentContent = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData('settings/payment').then(d => {
            setData(d);
            setLoading(false);
        });
    }, []);

    const handleToggle = (id, newStatus) => {
        // Mock the API call
        fetchData('settings/payment/methods/patch', { method: 'PATCH', body: JSON.stringify({ id, active: newStatus }) });

        setData(prevData => ({
            ...prevData,
            methods: prevData.methods.map(m =>
                m.id === id ? { ...m, active: newStatus } : m
            ),
        }));
    };

    if (loading) return <LoadingScreen />;

    return (
        <div className="space-y-6 p-4 md:p-8">
            <h1 className="text-2xl font-semibold text-white">Payment Methods</h1>
            <p className="text-gray-400 mb-6">Configure how you accept payments from customers</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {data.methods.map(method => (
                    <PaymentMethodCard key={method.id} method={method} onToggle={handleToggle} />
                ))}
            </div>

            <h2 className="text-xl font-bold text-white pt-4">Payout Settings</h2>
            <div className={`bg-[#022c33] p-6 rounded-xl shadow-lg space-y-4`}>
                <DarkInput label="Bank Account Name" value={data.payoutDetails.accountName} />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <DarkInput label="Bank Account Number" value={data.payoutDetails.accountNumber} readOnly />
                    <DarkInput label="Routing Number" value={data.payoutDetails.routingNumber} readOnly />
                </div>
                <DarkInput label="Payout Schedule" value={data.payoutDetails.schedule} />
            </div>

            <div className="flex justify-end pt-4">
                <button className={`bg-[#06b6d4] text-black font-semibold py-3 px-8 rounded-xl shadow-lg hover:bg-[#06b6d4]/80`}>
                    Save Changes
                </button>
            </div>
        </div>
    );
};

// 5. Settings Tab Content
const SettingsContent = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeSubTab, setActiveSubTab] = useState('Store Details'); // Store Details | Coupons | Security

    useEffect(() => {
        fetchData('settings/store').then(d => {
            setData(d);
            setLoading(false);
        });
    }, []);

    const handleSave = () => {
        // Mock API call to save settings
        fetchData('settings/store/patch', { method: 'PATCH', body: JSON.stringify(data) });
    };

    const renderSubContent = () => {
        switch (activeSubTab) {
            case 'Store Details':
                return (
                    <div className="space-y-6">
                        <h2 className="text-xl font-bold text-white">Store Information</h2>

                        {/* Logo Upload Section */}
                        <div className="flex items-center space-x-4">
                            <div className="w-24 h-24 bg-gray-700 rounded-full flex items-center justify-center text-gray-400">
                                {/* Placeholder for Logo */}
                                <div className="w-20 h-20 rounded-full bg-gray-500/30"></div>
                            </div>
                            <div className="flex space-x-2">
                                <button className={`bg-[#06b6d4] text-black font-medium py-2 px-4 rounded-xl flex items-center space-x-1 hover:bg-[#06b6d4]/80`}>
                                    <Upload size={18} />
                                    <span>Upload Logo</span>
                                </button>
                                <button className="bg-red-600 text-white font-medium py-2 px-4 rounded-xl hover:bg-red-700 flex items-center space-x-1">
                                    <X size={18} />
                                    <span>Remove</span>
                                </button>
                            </div>
                        </div>
                        <p className="text-xs text-gray-500">Recommended 200x200px (PNG or JPG)</p>

                        {/* Form Fields */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <DarkInput label="Store Name*" value={data.storeName} />
                            <DarkInput label="Vendor ID" value={data.vendorId} readOnly />
                            <DarkInput label="Email*" value={data.email} type="email" />
                            <DarkInput label="Phone Number*" value={data.phone} />
                        </div>
                        <div className="flex flex-col space-y-1">
                            <label className="text-sm text-gray-400 font-medium">Store Description</label>
                            <textarea
                                value={data.description}
                                rows="3"
                                className={`bg-[#022c33] text-white border border-gray-700/50 p-3 rounded-xl focus:border-[#06b6d4] focus:ring-0 outline-none transition duration-150`}
                            />
                        </div>
                        <DarkInput label="Store Address*" value={data.address} />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <DarkInput label="City*" value={data.city} />
                            <DarkInput label="ZIP/Postal Code*" value={data.zip} />
                        </div>

                        <div className="flex justify-end pt-4">
                            <button
                                className={`bg-[#06b6d4] text-black font-semibold py-3 px-8 rounded-xl shadow-lg hover:bg-[#06b6d4]/80`}
                                onClick={handleSave}
                            >
                                Save Changes
                            </button>
                        </div>
                    </div>
                );
            case 'Coupons':
                return (
                    <div className="text-white text-center p-12">
                        <h2 className="text-2xl font-bold mb-4">Coupon Management</h2>
                        <p className="text-gray-400">Future feature: Create, manage, and track coupon codes for your store.</p>
                    </div>
                );
            case 'Security':
                return (
                    <div className="space-y-6">
                        <h2 className="text-xl font-bold text-white flex items-center space-x-2">
                            <Lock size={20} className={THEME.ACCENT_CYAN_TEXT} />
                            <span>Security Settings</span>
                        </h2>
                        <div className={`bg-[#022c33] p-6 rounded-xl shadow-lg space-y-4`}>
                            <DarkInput label="Current Password" type="password" value="********" />
                            <DarkInput label="New Password" type="password" value="" />
                            <DarkInput label="Confirm New Password" type="password" value="" />
                            <button className={`bg-[#06b6d4] text-black font-semibold py-2 px-4 rounded-xl hover:bg-[#06b6d4]/80`}>
                                Change Password
                            </button>
                        </div>
                    </div>
                );
            default:
                return null;
        }
    };

    if (loading) return <LoadingScreen />;

    return (
        <div className="space-y-6 p-4 md:p-8">
            <h1 className="text-2xl font-semibold text-white">Settings</h1>
            <p className="text-gray-400 mb-6">Manage your store settings and preferences</p>

            <div className={`bg-[#022c33] p-6 rounded-xl shadow-lg`}>
                {/* Internal Tab Navigation (Store Details, Coupons, Security) */}
                <div className="flex border-b border-gray-700 mb-6">
                    {['Store Details', 'Coupons', 'Security'].map(tab => (
                        <button
                            key={tab}
                            className={`py-2 px-4 text-sm font-medium rounded-t-lg transition-colors ${activeSubTab === tab
                                ? `border-b-2 border-[#06b6d4] text-white`
                                : 'text-gray-500 hover:text-white'
                                }`}
                            onClick={() => setActiveSubTab(tab)}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                {renderSubContent()}
            </div>
        </div>
    );
};

// Global Loading Screen (matching the dark theme)
const LoadingScreen = () => (
    <div className={`flex items-center justify-center h-full w-full bg-[#00171f]`}>
        <div className="flex space-x-2">
            <div className="w-4 h-4 rounded-full bg-[#06b6d4] animate-bounce"></div>
            <div className="w-4 h-4 rounded-full bg-[#06b6d4] animate-bounce delay-150"></div>
            <div className="w-4 h-4 rounded-full bg-[#06b6d4] animate-bounce delay-300"></div>
        </div>
    </div>
);


// --- Main App Component ---
const VendorDashboard = () => {
    const { darkMode, toggleDarkMode, isLoaded } = useTheme();
    const themeClasses = darkMode
        ? "bg-[#0e1a1f] text-white"
        : "bg-white text-gray-900";
    const [activeTab, setActiveTab] = useState('Dashboard');
    const vendorInfo = { name: 'Gucci', platform: 'Multi-vendor Platform', id: '#VD4212' };

    const tabs = useMemo(() => ([
        { name: 'Dashboard', icon: LayoutDashboard, component: DashboardContent },
        { name: 'Orders', icon: ShoppingCart, component: OrdersContent },
        { name: 'Products', icon: Package, component: ProductsContent },
        { name: 'Payment', icon: CreditCard, component: PaymentContent },
        { name: 'Settings', icon: Settings, component: SettingsContent },
    ]), []);

    const ActiveComponent = useMemo(() => {
        const tab = tabs.find(t => t.name === activeTab);
        return tab ? tab.component : () => <div className="text-white p-8">404: Content Not Found</div>;
    }, [activeTab, tabs]);



    return (
        <>
            <div className={`min-h-screen transition-colors duration-300 ${themeClasses}`}>
                <Header darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
                <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-8 lg:py-12 space-y-6 md:space-y-8 lg:space-y-12">
                    {/* Header */}
                    <div className="flex items-center gap-2 mb-8">
                        <ChevronLeft className="w-6 h-6" />
                        <h1 className="text-2xl font-bold">My Account</h1>
                    </div>
                    <div className="flex gap-2">
                        {/* Sidebar */}
                        <div className="w-80 ">
                            <div className='bg-[#011F23] border rounded-tl-lg rounded-bl-lg border-[#07B6CD]  p-6'>
                                <div className={`bg-[#022c33] p-4 rounded-xl border border-gray-700/50`}>
                                    <div className={`bg-[#06b6d4] w-8 h-8 rounded-md mb-2`}></div>
                                    <p className="text-white font-bold">{vendorInfo.name}</p>
                                    <p className="text-gray-400 text-sm">{vendorInfo.platform}</p>
                                    <p className="text-xs font-mono text-[#06b6d4] mt-1">{vendorInfo.id}</p>
                                </div>

                                <nav className="space-y-2">
                                    {tabs.map(tab => (

                                        <button
                                            onClick={() => setActiveTab(tab.name)}
                                            className={`w-full text-left px-4 py-3 rounded-lg transition ${activeTab === tab.name ? 'bg-cyan-500 text-white' : 'hover:bg-teal-800 hover:bg-opacity-50'
                                                }`}
                                        >
                                            {tab.name}
                                        </button>
                                    ))}

                                </nav>

                                <div className="mt-8 pt-6 border-t border-[#07B6CD]">
                                    <button className="w-full text-left px-4 py-3 rounded-lg hover:bg-teal-800 hover:bg-opacity-50 transition text-red-400">
                                        Logout
                                    </button>
                                </div>

                            </div>

                        </div>

                        {/* Main Content */}
                        <div className=" bg-[#011F23]">
                            <ActiveComponent />
                        </div>
                    </div>

                </div>
          
                <Footer darkMode={darkMode} />
            </div>
        </>
    );
};

export default VendorDashboard;
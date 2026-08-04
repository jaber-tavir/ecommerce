import {
	Mail,
	Phone,
	Instagram,
	Linkedin,
	Twitter,
	Facebook,
	ChevronRight,
	ShieldCheck,
	Award,
	Star,
	HeadphonesIcon,
} from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { getCookie } from "cookies-next";

export default function Footer({ darkMode }) {
	const [footerData, setFooterData] = useState();
	const [loading, setLoading] = useState(true);
	const [subscribe, setSubscribe] = useState("");
	const [message, setMessage] = useState("");

	useEffect(() => {
		const controller = new AbortController();
		const cacheKey = "footer_cache_v1";
		const expiryKey = "footer_cache_expiry_v1";

		const cached = localStorage.getItem(cacheKey);
		const expiry = localStorage.getItem(expiryKey);

		const now = Date.now();

		// ✔ If cached and not expired → use cache
		if (cached && expiry && now < Number(expiry)) {
			setFooterData(JSON.parse(cached));
			setLoading(false);
			return;
		}

		const fetchData = async () => {
			setLoading(true);

			try {
				const res = await fetch(
					`${process.env.NEXT_PUBLIC_API_URL}/common/get-footer`,
					{
						method: "GET",
						headers: {
							"Content-Type": "application/json",
							Authorization: `Bearer ${getCookie("token")}`,
						},
						signal: controller.signal,
					},
				);

				if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

				const json = await res.json();

				const footerData = json.settings ?? [];
				setFooterData(footerData);

				// ✔ Save to localStorage (1 hour)
				const expiresIn = 3600 * 1000; // 1 hour
				localStorage.setItem(cacheKey, JSON.stringify(footerData));
				localStorage.setItem(expiryKey, String(now + expiresIn));
			} catch (err) {
				if (err.name !== "AbortError") {
					console.error("Failed to fetch footer:", err);
				}
			} finally {
				setLoading(false);
			}
		};

		fetchData();

		return () => controller.abort();
	}, []);

	useEffect(() => {
		if (!message) return;

		const timer = setTimeout(() => {
			setMessage("");
		}, 1000);

		return () => clearTimeout(timer); // cleanup
	}, [message]);

	const handleSubmit = async (e) => {
		e.preventDefault();
		try {
			const res = await fetch(
				`${process.env.NEXT_PUBLIC_API_URL}/common/subscribe`,
				{
					method: "POST",
					headers: {
						"Content-Type": "application/json",
					},
					body: JSON.stringify({ email: subscribe }),
				},
			);
			const data = await res.json();
			if (!res.ok) throw new Error(data.error);
			setMessage(data.message);
			setSubscribe("");
		} catch (err) {
			console.log(err);
		}
	};

	const isDark = darkMode;

	// ── Token system matching Header.jsx exactly ──
	const bg = isDark ? "bg-theme-dark" : "bg-gray-50";
	const bottomBg = isDark ? "bg-[#10060C]" : "bg-gray-200";
	const border = isDark ? "border-primary/20" : "border-gray-200";
	const headClr = isDark ? "text-primary-100" : "text-gray-900";
	const mutedClr = isDark ? "text-white/35" : "text-gray-400";
	const divider = isDark ? "divide-primary/15" : "divide-gray-200";
	const linkCls = `${isDark ? "text-white/50 hover:text-primary-100" : "text-gray-500 hover:text-gray-900"} transition-colors duration-200 text-[13px] leading-relaxed`;

	const socialLinks = [
		{
			href: footerData?.facebook_link,
			icon: <Facebook size={16} />,
			label: "Facebook",
			bg: "hover:bg-[#1877F2]",
		},
		{
			href: footerData?.twitter_link,
			icon: <Twitter size={16} />,
			label: "Twitter",
			bg: "hover:bg-[#1DA1F2]",
		},
		{
			href: footerData?.linkedin_link,
			icon: <Linkedin size={16} />,
			label: "LinkedIn",
			bg: "hover:bg-[#0077B5]",
		},
		{
			href: footerData?.instagram_link,
			icon: <Instagram size={16} />,
			label: "Instagram",
			bg: "hover:bg-[#E1306C]",
		},
	];

	const trustItems = [
		{
			icon: <Award size={22} className='text-primary' />,
			title: "Quality Products",
			sub: "Verified & trusted",
		},
		{
			icon: <ShieldCheck size={22} className='text-primary' />,
			title: "Secure Payment",
			sub: "100% protected",
		},
		{
			icon: <Star size={22} className='text-primary' />,
			title: "Top Rated",
			sub: "5-star reviews",
		},
		{
			icon: <HeadphonesIcon size={22} className='text-primary' />,
			title: "24/7 Support",
			sub: "Dedicated help",
		},
	];

	return (
		<footer
			className={`mt-8 md:mt-16 text-sm ${bg} ${isDark ? "text-primary-100" : "text-gray-800"}`}>
			{/* ────────────────────────────────────────────
                0.  TRUST BADGE STRIP
            ──────────────────────────────────────────── */}
			<div className={`border-b ${border}`}>
				<div className='max-w-7xl mx-auto px-4 md:px-6'>
					<div
						className={`grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 ${divider}`}>
						{trustItems.map(({ icon, title, sub }) => (
							<div key={title} className='flex items-center gap-3 px-4 py-5'>
								<div className='w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0'>
									{icon}
								</div>
								<div>
									<p className={`text-[13px] font-semibold ${headClr}`}>
										{title}
									</p>
									<p className={`text-[11px] ${mutedClr}`}>{sub}</p>
								</div>
							</div>
						))}
					</div>
				</div>
			</div>

			{/* ────────────────────────────────────────────
                1.  NEWSLETTER BANNER
            ──────────────────────────────────────────── */}
			<div className='bg-gradient-to-r from-primary via-[#7a0843] to-primary'>
				<div className='max-w-7xl mx-auto px-4 md:px-6 py-7 flex flex-col md:flex-row items-center justify-between gap-5'>
					<div>
						<p className='text-[11px] tracking-widest uppercase text-white/70 font-medium mb-0.5'>
							Newsletter
						</p>
						<h2 className='text-lg md:text-xl font-bold text-white leading-tight'>
							Get exclusive deals &amp; offers
						</h2>
						<p className='text-[12px] text-white/70 mt-0.5 hidden sm:block'>
							Subscribe and be the first to know about promotions &amp; new
							arrivals.
						</p>
					</div>
					<div className='w-full md:w-[420px] shrink-0'>
						<form onSubmit={handleSubmit} className='flex gap-2'>
							<div className='relative flex-grow'>
								<Mail className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/50' />
								<input
									placeholder='Your email address'
									value={subscribe}
									onChange={(e) => setSubscribe(e.target.value)}
									className='w-full pl-10 pr-4 py-2.5 text-sm rounded-xl bg-white/15 placeholder-white/50 text-white border border-white/20 outline-none focus:ring-2 focus:ring-white/30 focus:border-white/40 transition-all duration-200'
									type='email'
									required
								/>
							</div>
							<button
								type='submit'
								className='px-5 py-2.5 bg-white text-primary text-xs font-bold tracking-widest rounded-xl hover:bg-white/90 active:scale-[0.97] transition-all duration-200 whitespace-nowrap shadow-lg'>
								SUBSCRIBE
							</button>
						</form>
						{message && (
							<p className='text-[11px] text-white/90 mt-1.5 ml-1'>{message}</p>
						)}
						<p className='text-[10px] text-white/50 mt-1.5 ml-1'>
							By subscribing you agree to our{" "}
							<Link
								href='/page/terms-conditions'
								className='text-white/80 hover:text-white underline'>
								Terms
							</Link>{" "}
							&amp;{" "}
							<Link
								href='/page/privacy-policy'
								className='text-white/80 hover:text-white underline'>
								Privacy Policy
							</Link>
							.
						</p>
					</div>
				</div>
			</div>

			{/* ────────────────────────────────────────────
                2.  MAIN COLUMNS
            ──────────────────────────────────────────── */}
			<div className={`border-b ${border}`}>
				<div className='max-w-7xl mx-auto px-4 md:px-6 py-10 md:py-12'>
					<div className='grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-8 md:gap-6'>
						{/* ── Contact ── */}
						<div className='col-span-2 sm:col-span-3 lg:col-span-1'>
							<h3
								className={`text-[11px] font-bold tracking-widest uppercase mb-4 ${isDark ? "text-primary-300" : "text-primary"}`}>
								{footerData?.contact_section_title || "Contact Us"}
							</h3>
							<div
								dangerouslySetInnerHTML={{
									__html: footerData?.contact_section_address,
								}}
								className={`text-[12px] mb-5 leading-relaxed ${mutedClr}`}
							/>
							<div className='space-y-3'>
								<a
									href={`tel:${footerData?.contact_section_phone}`}
									className='flex items-center gap-2.5 group'>
									<span className='w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors'>
										<Phone size={13} className='text-primary' />
									</span>
									<div>
										<p className={`text-[10px] ${mutedClr}`}>
											{footerData?.contact_section_phone_content}
										</p>
										<p
											className={`text-[13px] font-semibold ${headClr} group-hover:text-primary transition-colors`}>
											{footerData?.contact_section_phone}
										</p>
									</div>
								</a>
								<a
									href={`mailto:${footerData?.contact_section_email}`}
									className='flex items-center gap-2.5 group'>
									<span className='w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors'>
										<Mail size={13} className='text-primary' />
									</span>
									<div>
										<p className={`text-[10px] ${mutedClr}`}>
											{footerData?.contact_section_email_content}
										</p>
										<p
											className={`text-[12px] font-medium ${headClr} group-hover:text-primary transition-colors`}>
											{footerData?.contact_section_email}
										</p>
									</div>
								</a>
							</div>
						</div>

						{/* ── Link widgets ── */}
						{[
							{
								title: footerData?.link_widget_title,
								labels: footerData?.link_widget_label,
								links: footerData?.link_widget_link,
							},
							{
								title: footerData?.link_widget_two_title,
								labels: footerData?.link_widget_2_label,
								links: footerData?.link_widget_2_link,
							},
							{
								title: footerData?.link_widget_three_title,
								labels: footerData?.link_widget_3_label,
								links: footerData?.link_widget_3_link,
							},
						].map((section, index) => (
							<div key={index}>
								<h3
									className={`text-[11px] font-bold tracking-widest uppercase mb-4 ${isDark ? "text-primary-300" : "text-primary"}`}>
									{section.title}
								</h3>
								<ul className='space-y-2'>
									{section?.labels?.map((label, li) => (
										<li key={li}>
											<a
												href={section.links?.[li]}
												target='_blank'
												rel='noopener noreferrer'
												className={`${linkCls} flex items-center gap-1 group`}>
												<ChevronRight
													size={12}
													className='text-primary/0 group-hover:text-primary/70 -ml-1 transition-all duration-200 group-hover:ml-0'
												/>
												{label}
											</a>
										</li>
									))}
								</ul>
							</div>
						))}

						{/* ── App + Social ── */}
						<div>
							<h3
								className={`text-[11px] font-bold tracking-widest uppercase mb-4 ${isDark ? "text-primary-300" : "text-primary"}`}>
								Get the App
							</h3>
							<div className='flex flex-col gap-2.5 mb-6'>
								<Link
									href={footerData?.google_play_link || "#"}
									className='block w-fit'>
									<img
										src='/images/22.png'
										alt='Google Play'
										className='h-9 w-auto hover:opacity-90 transition-opacity rounded-md'
									/>
								</Link>
								<Link
									href={footerData?.apple_store_link || "#"}
									className='block w-fit'>
									<img
										src='/images/23.png'
										alt='App Store'
										className='h-9 w-auto hover:opacity-90 transition-opacity rounded-md'
									/>
								</Link>
							</div>
							<h3
								className={`text-[11px] font-bold tracking-widest uppercase mb-3 ${isDark ? "text-primary-300" : "text-primary"}`}>
								Follow Us
							</h3>
							<div className='flex gap-2 flex-wrap'>
								{socialLinks.map(({ href, icon, label, bg: hoverBg }) => (
									<Link
										key={label}
										href={href || "#"}
										aria-label={label}
										className={`w-8 h-8 rounded-lg border flex items-center justify-center ${hoverBg} hover:border-transparent transition-all duration-200 hover:scale-110 hover:text-white ${isDark ? "bg-theme-card border-primary/20 text-white/40" : "bg-white border-gray-200 text-gray-500"}`}>
										{icon}
									</Link>
								))}
							</div>
						</div>
					</div>
				</div>
			</div>

			{/* ────────────────────────────────────────────
                4.  PAYMENT METHODS ROW
            ──────────────────────────────────────────── */}
			<div className={`border-b ${border}`}>
				<div className='max-w-7xl mx-auto px-4 md:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4'>
					<p
						className={`text-[11px] font-semibold tracking-widest uppercase ${isDark ? "text-white/30" : "text-gray-400"}`}>
						Secure Payments
					</p>
					<div className='flex flex-wrap items-center gap-2'>
						{["paypal", "stripe", "zeprapay"].map((p) => (
							<div
								key={p}
								className='h-7 px-2 bg-white rounded-md flex items-center justify-center'>
								<img
									src={`/images/${p}.png`}
									alt={p}
									className='h-4 w-auto object-contain'
								/>
							</div>
						))}
						{/* SSL badge */}
						<div
							className={`flex items-center gap-1.5 ml-2 border-l pl-3 ${isDark ? "border-primary/15" : "border-gray-300"}`}>
							<ShieldCheck size={14} className='text-emerald-400' />
							<span className='text-[10px] text-emerald-400 font-semibold tracking-wide'>
								SSL Secured
							</span>
						</div>
					</div>
				</div>
			</div>

			{/* ────────────────────────────────────────────
                5.  BOTTOM COPYRIGHT BAR
            ──────────────────────────────────────────── */}
			<div className={bottomBg}>
				<div className='max-w-7xl mx-auto px-4 md:px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-3'>
					<div
						dangerouslySetInnerHTML={{ __html: footerData?.copyright_text }}
						className={`text-[11px] prose max-w-none ${mutedClr} [&_a]:text-primary [&_a:hover]:underline [&_a]:no-underline`}
					/>
					<div className='flex items-center gap-1 text-[11px] flex-wrap justify-center'>
						<Link
							href='/page/terms-conditions'
							className={`${isDark ? "text-white/35 hover:text-primary-100" : "text-gray-500 hover:text-gray-900"} transition-colors duration-200 px-2`}>
							Terms &amp; Conditions
						</Link>
						<span className={mutedClr}>|</span>
						<Link
							href='/page/privacy-policy'
							className={`${isDark ? "text-white/35 hover:text-primary-100" : "text-gray-500 hover:text-gray-900"} transition-colors duration-200 px-2`}>
							Privacy Policy
						</Link>
					</div>
				</div>
			</div>
		</footer>
	);
}

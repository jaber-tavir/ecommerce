"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { setCookie } from "cookies-next";
import { toast } from "react-toastify";
import { Eye, EyeOff, ArrowLeft } from "lucide-react";
import "../tailwind.css";

export default function Login() {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [loading, setLoading] = useState(false);
	const [siteName, setSiteName] = useState("");
	const router = useRouter();

	const handleLogin = async (e: React.FormEvent) => {
		e.preventDefault();
		if (loading) return;

		setLoading(true);
		setError("");

		try {
			const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ email, password }),
			});
			const data = await res.json();
			if (data.token) {
				setCookie("token", data.token);
				setCookie("loginUser", JSON.stringify(data.user));
				toast.success("Login successfully");
				if (data?.user?.user_type === "admin" || data?.user?.user_type === "employee") {
					typeof window !== "undefined" && window.location.replace("/admin");

				} else if (data.user.user_type === "seller") {
					typeof window !== "undefined" && window.location.replace("/seller");

				} else if (data.user.user_type === "rider") {

					typeof window !== "undefined" && window.location.replace("/rider");
				} else {
					
					typeof window !== "undefined" && window.location.replace("/");
				}
			} else {
				setError("Invalid email or password!");
				toast.error("Invalid email or password!");
			}
		} catch (err) {
			toast.error("Something went wrong");
			setError("Something went wrong");
		} finally {
			setLoading(false);
		}
	};
	useEffect(() => {
		const fetchData = async () => {
			try {
				const res = await fetch(
					`${process.env.NEXT_PUBLIC_API_URL}/common/fetch/settings/information`,
					{ cache: "no-store" } // force fresh fetch
				);

				if (!res.ok) throw new Error("Fetch failed");

				const data = await res.json();
				setSiteName(data?.site_name);

				// ✅ Update cache
				localStorage.setItem("site_settings", JSON.stringify(data));
			} catch (err) {
				console.error("Fetch failed:", err);
			}
		};

		// ✅ Detect hard reload
		const navigation = performance.getEntriesByType("navigation")[0];
		const isHardReload = navigation?.type === "reload";

		if (isHardReload) {
			fetchData();
		} else {
			const cached = localStorage.getItem("site_settings");

			if (cached) {
				const data = JSON.parse(cached);
				setSiteName(data?.site_name);
			} else {
				fetchData();
			}
		}
	}, []);
	return (
		<div className='min-h-screen flex flex-col justify-center bg-white'>
			<section className='bg-white overflow-hidden'>
				<div className='container mx-auto px-4'>
					<div className='max-w-4xl mx-auto py-8'>
						<div className='bg-white shadow-none rounded-none border-0'>
							<div className='flex flex-col lg:flex-row'>
								{/* Left side image */}
								<div className='lg:w-1/2'>
									<div className='relative w-full h-64 lg:h-full'>
										<Image
											src='/assets/img/loginImg.png'
											alt='Banner'
											fill
											className='object-cover'
											priority
										/>
									</div>
								</div>

								{/* Right side form */}
								<div className='lg:w-1/2 p-6 lg:p-10 flex flex-col justify-center'>
									<div className='text-center lg:text-left'>
										<h1 className='text-xl lg:text-2xl font-bold text-blue-600 uppercase'>
											Welcome to {siteName || process.env.NEXT_PUBLIC_SITE_NAME}
										</h1>
										<h5 className='text-sm font-normal text-gray-900 mt-2'>
											Login to your account
										</h5>
										{error && (
											<div className='text-red-500 text-sm text-left mt-2'>
												{error}
											</div>
										)}
									</div>

									<form className='pt-6' onSubmit={handleLogin} autoComplete="off">
										<div className='mb-4'>
											<label
												htmlFor='email'
												className='block text-xs font-bold text-gray-700'>
												Email
											</label>
											<input
												type='email'
												className='w-full px-3 text-gray-700 py-2 border border-gray-300 rounded-none focus:outline-none focus:ring-2 focus:ring-blue-500'
												placeholder='johndoe@example.com'
												name='email'
												id='email'
												autoComplete='off'
												value={email}
												required
												onChange={(e) => setEmail(e.target.value)}
											/>
										</div>

										<div className='mb-4'>
											<label
												htmlFor='password'
												className='block text-xs font-bold text-gray-700'>
												Password
											</label>
											<div className='relative'>
												<input
													type={showPassword ? "text" : "password"}
													className='w-full text-gray-700 px-3 py-2 border border-gray-300 rounded-none focus:outline-none focus:ring-2 focus:ring-blue-500'
													placeholder='Password'
													name='password'
													id='password'
													value={password}
													required
													onChange={(e) => setPassword(e.target.value)}
												/>
												<div
													className='absolute right-3 top-1/2 transform -translate-y-1/2 cursor-pointer text-gray-600'
													onClick={() => setShowPassword(!showPassword)}>
													{showPassword ? (
														<EyeOff size={20} />
													) : (
														<Eye size={20} />
													)}
												</div>
											</div>
										</div>

										<div className='mb-6 mt-6'>
											<button
												type='submit'
												disabled={loading}
												className='w-full bg-blue-600 text-white font-bold text-sm py-2 px-4 rounded-none hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 flex items-center justify-center'>
												{loading && (
													<span className='animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2'></span>
												)}
												{loading ? "Logging in..." : "Login"}
											</button>
										</div>
									</form>
								</div>
							</div>

							{/* Back to home */}
							<div className='mt-6 mr-4 lg:mr-0'>
								<a
									href='/'
									className='ml-auto text-sm font-bold flex items-center text-blue-600 max-w-fit'>
									<ArrowLeft className='text-xl mr-1' />
									Back to Home Page
								</a>
							</div>
						</div>
					</div>
				</div>
			</section>
		</div>
	);
}

"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { setCookie } from "cookies-next";
import { toast } from 'react-toastify';
import Select from "react-select";
export default function Registration() {
  
  const router = useRouter()
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [shop, setShop] = useState("");
  const [address, setAddress] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [divisions, setDivisions] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);
  const [upazillas, setUpazillas] = useState<any[]>([]);
  const [unions, setUnions] = useState<any[]>([]);

  const [selectedDivision, setSelectedDivision] = useState<any>(null);
  const [selectedDistrict, setSelectedDistrict] = useState<any>(null);
  const [selectedUpazilla, setSelectedUpazilla] = useState<any>(null);
  const [selectedUnion, setSelectedUnion] = useState<any>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  // --- Fetch divisions on mount ---
  useEffect(() => {
    const fetchDivisions = async () => {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/get/divisions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const json = await res.json();
      setDivisions(json.map((d: any) => ({ value: d.id, label: `${d.name} (${d.bn_name})` })));
    };
    fetchDivisions();
  }, []);

  // --- Fetch districts when division changes ---
  useEffect(() => {
    if (!selectedDivision) {
      setDistricts([]);
      setSelectedDistrict(null);
      setUpazillas([]);
      setSelectedUpazilla(null);
      setUnions([]);
      setSelectedUnion(null);
      return;
    }

    const fetchDistricts = async () => {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/get/districts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ division_id: selectedDivision.value }),
      });
      const json = await res.json();
      setDistricts(json.map((d: any) => ({ value: d.id, label: `${d.name} (${d.bn_name})` })));
      setSelectedDistrict(null);
      setUpazillas([]);
      setSelectedUpazilla(null);
      setUnions([]);
      setSelectedUnion(null);
    };

    fetchDistricts();
  }, [selectedDivision]);

  // --- Fetch upazillas when district changes ---
  useEffect(() => {
    if (!selectedDistrict) {
      setUpazillas([]);
      setSelectedUpazilla(null);
      setUnions([]);
      setSelectedUnion(null);
      return;
    }

    const fetchUpazillas = async () => {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/get/upazillas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ district_id: selectedDistrict.value }),
      });
      const json = await res.json();
      setUpazillas(json.map((u: any) => ({ value: u.id, label: `${u.name} (${u.bn_name})` })));
      setSelectedUpazilla(null);
      setUnions([]);
      setSelectedUnion(null);
    };

    fetchUpazillas();
  }, [selectedDistrict]);

  // --- Fetch unions when upazilla changes ---
  useEffect(() => {
    if (!selectedUpazilla) {
      setUnions([]);
      setSelectedUnion(null);
      return;
    }

    const fetchUnions = async () => {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/get/unions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ upazilla_id: selectedUpazilla.value }),
      });
      const json = await res.json();
      setUnions(json.map((u: any) => ({ value: u.id, label: `${u.name} (${u.bn_name})` })));
      setSelectedUnion(null);
    };

    fetchUnions();
  }, [selectedUpazilla]);

  // --- Clear errors when user selects ---
  useEffect(() => {
    if (selectedDivision) setErrors((prev) => prev.filter((err) => !err.includes("Division")));
  }, [selectedDivision]);

  useEffect(() => {
    if (selectedDistrict) setErrors((prev) => prev.filter((err) => !err.includes("District")));
  }, [selectedDistrict]);

  useEffect(() => {
    if (selectedUpazilla) setErrors((prev) => prev.filter((err) => !err.includes("Upazilla")));
  }, [selectedUpazilla]);

  useEffect(() => {
    if (selectedUnion) setErrors((prev) => prev.filter((err) => !err.includes("Union")));
  }, [selectedUnion]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: string[] = [];

    if (!firstName.trim()) newErrors.push("First name is required");
    if (!lastName.trim()) newErrors.push("Last name is required");
    if (!email.trim()) newErrors.push("Email is required");
    if (!phone.trim()) newErrors.push("Phone number is required");
    if (!address.trim()) newErrors.push("Address is required");
    if (!selectedDivision) newErrors.push("Division is required");
    if (!selectedDistrict) newErrors.push("District is required");
    if (!selectedUpazilla) newErrors.push("Upazilla is required");
    if (!selectedUnion) newErrors.push("Union is required");

    setErrors(newErrors);

    errors.map((err, idx) => {
      toast.error(err);
    })

    if (newErrors.length === 0) {
      const payload = {
        first_name: firstName,
        last_name: lastName,
        email,
        phone,
        shop,
        address,
        division_id: selectedDivision.value,
        district_id: selectedDistrict.value,
        upazilla_id: selectedUpazilla.value,
        union_id: selectedUnion.value,
      };

      console.log("Submitting payload:", payload);
      setLoading(true);
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/seller/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          toast.error(data.error || 'Something went wrong');
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        router.replace('/seller/registration/success')
      } catch (err: any) {
        toast.error(err);
      }
      finally {
        setLoading(false);
      }
    }
  };





  return (
    <div className="aiz-main-wrapper d-flex flex-column justify-content-md-center bg-white">
      <h1
        className="text-center fs-20 fs-md-20 fw-700 p-5"
        style={{ textTransform: "uppercase", backgroundColor: "#f9f0fb" }}
      >
        Seller Application
      </h1>
      <section className="bg-white overflow-hidden">
        <div className="px-5 container">


          <form className="pt-3 px-0 px-md-5 " onSubmit={handleSubmit}>
            <h5 className="fw-700">Seller Information</h5>
            <p>
              Fill the form below or write us We Will help you as soon as
              possible
            </p>

            {/* Gradient Line */}
            <div className="progress-line">
              <div className="progress-fill" style={{ width: "5%" }}></div>
            </div>

            <div className="row mt-4">
              {/* Left Column */}

              <div className="col-md-6">
                <div className="form-group">
                  <label htmlFor="email" className="fs-12 fw-700">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
                      <circle cx="12" cy="6" r="3" fill="#28a745" />
                      <path d="M12 10c-4 0-4 4-4 6h8c0-2 0-6-4-6z" fill="#28a745" />
                    </svg>

                    First Name
                  </label>
                  <span className="text-danger">*</span>
                  <input
                    type="text"
                    className="form-control rounded-0"
                    placeholder="Type First Name"
                    autoComplete="off"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                    style={{ paddingLeft: "11px", height: "39px !important", borderRadius: "5px !important" }}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="password" className="fs-12 fw-700">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="12" height="12" fill="#28a745">
                      <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
                    </svg><span className="ml-1">Email Address </span> <span className="text-danger">*</span>
                  </label>
                  <input
                    type="email"
                    className="form-control rounded-0"
                    placeholder="Type Email Address"
                    required
                    style={{ paddingLeft: "11px", height: "39px !important", borderRadius: "5px !important" }}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              {/* Right Column */}
              <div className="col-md-6">
                <div className="form-group">
                  <label htmlFor="username" className="fs-12 fw-700">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
                      <circle cx="12" cy="6" r="3" fill="#28a745" />
                      <path d="M12 10c-4 0-4 4-4 6h8c0-2 0-6-4-6z" fill="#28a745" />
                    </svg>Last Name
                  </label>
                  <span className="text-danger">*</span>
                  <input
                    type="text"
                    className="form-control rounded-0"
                    placeholder="Type Last Name"
                    required
                    style={{ paddingLeft: "11px", height: "39px !important", borderRadius: "5px !important" }}
                    autoComplete="off"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="phone" className="fs-12 fw-700">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="12" height="12" fill="#28a745">
                      <path d="M6.62 10.79a15.053 15.053 0 006.59 6.59l2.2-2.2a1 1 0 011.11-.21c1.2.48 2.5.74 3.85.74a1 1 0 011 1V20a1 1 0 01-1 1C10.07 21 3 13.93 3 5a1 1 0 011-1h3.5a1 1 0 011 1c0 1.35.26 2.65.74 3.85a1 1 0 01-.21 1.11l-2.2 2.2z" />
                    </svg> <span>
                      Phone Number </span> <span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    className="form-control rounded-0"
                    placeholder="Type Phone Number"
                    required
                    style={{ paddingLeft: "11px", height: "39px !important", borderRadius: "5px !important" }}
                    autoComplete="off"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <h5 className="fw-700">Shop Information</h5>
            <p>
              Fill the form below or write us We Will help you as soon as
              possible
            </p>

            {/* Gradient Line */}
            <div className="progress-line">
              <div className="progress-fill" style={{ width: "5%" }}></div>
            </div>

            <div className="row mt-4">
              {/* Left Column */}
              <div className="col-md-6">
                <div className="form-group">
                  <label htmlFor="email" className="fs-12 fw-700">
                    Shop Name
                  </label>
                  <span className="text-danger">*</span>
                  <input
                    type="text"
                    className="form-control rounded-0"
                    placeholder="Type Shop Name"
                    autoComplete="off"
                    required
                    style={{ paddingLeft: "11px", height: "39px !important", borderRadius: "5px !important" }}
                    value={shop}
                    onChange={(e) => setShop(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="password" className="fs-12 fw-700">
                    District <span className="text-danger">*</span>
                  </label>

                  <Select
                    options={districts}
                    value={selectedDistrict}
                    onChange={setSelectedDistrict}
                    placeholder="Select District"
                    isClearable
                  // isDisabled={!districts.length}
                  />

                </div>
                <div className="form-group">
                  <label htmlFor="password" className="fs-12 fw-700">
                    Union <span className="text-danger">*</span>
                  </label>
                  <Select
                    options={unions}
                    value={selectedUnion}
                    onChange={setSelectedUnion}
                    placeholder="Select Union"
                    isClearable
                  // isDisabled={!unions.length}
                  />
                </div>
              </div>

              {/* Right Column */}
              <div className="col-md-6">
                <div className="form-group">
                  <label htmlFor="username" className="fs-12 fw-700">
                    Division
                  </label>
                  <span className="text-danger">*</span>
                  <Select
                    options={divisions}
                    value={selectedDivision}
                    onChange={setSelectedDivision}
                    placeholder="Select Division"
                    isClearable
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="phone" className="fs-12 fw-700">
                    Upazila <span className="text-danger">*</span>
                  </label>
                  <Select
                    options={upazillas}
                    value={selectedUpazilla}
                    onChange={setSelectedUpazilla}
                    placeholder="Select Upazilla"
                    isClearable
                  // isDisabled={!upazillas.length}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="phone" className="fs-12 fw-700">
                    Address <span className="text-danger">*</span>
                  </label>
                  <textarea className="form-control xrounded-0" required value={address}
                    onChange={(e) => setAddress(e.target.value)}></textarea>
                </div>
              </div>
            </div>

            <div className="mb-4 mt-4 row">
              <div className="col-md-3 col-1"></div>
              <div className="col-md-6 col-12">
                <div className="py-2" style={{ textAlign: "center" }}>
                  <input required type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)}></input><span className="pl-2">I Agree all terms and condition in {process.env.NEXT_PUBLIC_SITE_NAME}</span>
                </div>
                <button
                  type="submit"
                  className="btn btn-seller-create btn-block fw-700 fs-14"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Creating...
                    </>
                  ) : (
                    "Create Seller Account"
                  )}
                </button>
              </div>

            </div>
            <div className="col-md-3 col-1"></div>
          </form>
        </div>
      </section>
    </div>
  );
}

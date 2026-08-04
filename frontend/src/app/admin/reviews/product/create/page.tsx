"use client";
import { useState, useRef, useEffect } from "react";

import { getCookie } from "cookies-next";
import { useRouter } from "next/navigation";
import { toast } from 'react-toastify';
import Select from "react-select";
import DateRangePicker from "@/components/DateRangePicker";
import { StarIcon } from "lucide-react";
import ImageUploader from "@/components/ImageUploader";

interface FormType {
  product_id: "";
  custom_reviewer_name: string | null;
  comment: string | null;
  rating: string | null;
  range_date: "";
  type: string;
  custom_reviewer_image: File | null;
  customReviewerImagePreview?: string | null;
  photos?: File | null;
  photosPreview?: string | null;
  // add other fields here if needed
}

export default function Home() {
  const router = useRouter();
  const bannerInputRef = useRef<HTMLInputElement>(null);
  const [submitting, setSubmitting] = useState(false);
  const [useSystemDate, setUseSystemDate] = useState(true);
  const [categories, setCategories] = useState<{ id: number; name: string }[]>(
    []
  );

  const [products, setProducts] = useState<any[]>([]);
  const [form, setForm] = useState<FormType>({
    product_id: "",
    custom_reviewer_name: "",
    comment: "",
    rating: "",
    range_date: "",
    type: "fake",
    custom_reviewer_image: null as File | null,
    customReviewerImagePreview: "",
    photos: null as File | null,
    photosPreview: "",

  });

  const handleDeleteFile = (field: "photos" | "custom_reviewer_image") => {
    const previewField = field === "photos" ? "photosPreview" : "customReviewerImagePreview";

    setForm(prevForm => ({
      ...prevForm,
      [field]: null,
      [previewField]: null
    }));

    // reset the actual input field
    const inputRef = bannerInputRef;
    if (inputRef.current) inputRef.current.value = "";
  };


  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value, files } = e.target as HTMLInputElement;

    if (files && files.length > 0) {
      const file = files[0];
      let previewName = "";
      if (name === "photos") previewName = "photosPreview";
      if (name === "custom_reviewer_image") previewName = "customReviewerImagePreview";
      if (name === "custom_reviewer_image") previewName = "customReviewerImagePreview";
      setForm({ ...form, [name]: file, [previewName]: URL.createObjectURL(file) });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const fetchProducts = async (categoryId: number) => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/products/by-category`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${getCookie("token")}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            category_id: categoryId,
          }),
        }
      );

      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

      const json = await res.json();

      const options = json.map((p: any) => ({
        value: p.product?.id,
        label: p.product?.name,
      }));

      setProducts(options);

    } catch (err) {
      console.error("Failed to fetch products:", err);
    }
  };


  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/categories/get-category`,
          {
            headers: {
              Authorization: `Bearer ${getCookie("token")}`,
              "Content-Type": "application/json",
            },
          }
        );
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        const json = await res.json();

        const options = json.map((product: any) => ({
          value: product.id,
          label: product.name,
        }));
        setCategories(options);
      } catch (err) {
        console.error("Failed to fetch categories:", err);
      }
    };

    fetchCategories();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const formData = new FormData();

    if (form.range_date) {
      
      formData.append("custom_date", form?.range_date?.startDate || null)
    }

    formData.append("created_at_is_custom", 1);
    Object.keys(form).forEach((key) => {
      const typedKey = key as keyof FormType;

      if (form[typedKey] instanceof File) {
        formData.append(typedKey, form[typedKey] as File);
      } else if (!typedKey.endsWith("Preview")) {
        formData.append(typedKey, form[typedKey] as string | null || "");
      }
    });



    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/reviews`, {
        method: "POST",
        body: formData,
        headers: {
          Authorization: `Bearer ${getCookie('token')}`, // ✅ add token here
        },
      });

      // Check for HTTP 200–299 status
      if (!res.ok) {
        // res.ok is true for 200–299
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const data = await res.json();

      if (res.status === 200 || res.status === 201) {
        setSubmitting(false);
        toast.success('Review created successfully!');
        router.replace("/admin/reviews/product");

      }
    } catch (err) {
      console.error("Request failed:", err);
    }
  };

  return (

    <div className="row">
      <div className="col-lg-8 mx-auto">
        <div className="card">
          <div className="card-header">
            <h5 className="mb-0 h6">Add New Custom Review</h5>
          </div>
          <div className="card-body">
            <form className="form-horizontal" onSubmit={handleSubmit}>
              {/* Name */}
              <div className="form-group row">
                <label className="col-md-3 col-form-label">Custom Reviewer Name<span className="text-danger">*</span> </label>
                <div className="col-md-9">
                  <input
                    type="text"
                    placeholder="Custom Reviewer Name"
                    name="custom_reviewer_name"
                    className="form-control"
                    value={form.custom_reviewer_name}
                    required
                    onChange={handleChange}
                  />
                </div>
              </div>

              {/* Banner */}
              <div className="form-group row">
                <label className="col-md-3 col-form-label">Custom Reviewer Image</label>
                <div className="col-md-9">
                  <ImageUploader

                    multiple={false}
                    aspect={1}
                    initialFiles={form.custom_reviewer_image ? [{ file: form.custom_reviewer_image, preview: form.customReviewerImagePreview! }] : []}
                    onChange={(file) => {
                      setForm((prev) => ({
                        ...prev,
                        custom_reviewer_image: file as File | null, // File[], // File[] for multiple
                        customReviewerImagePreview: file ? URL.createObjectURL(file as File) : null,
                      }));
                    }}
                  />
                  {/* <input
                      type="file"
                      name="custom_reviewer_image"
                      className="form-control"
                      accept="image/*"
                      onChange={handleChange}
                      ref={bannerInputRef}
                    />
                    <small className="text-muted">Minimum: 150x150 px</small>
                    {form.customReviewerImagePreview && (
                      <div>
                        <img
                          width={100}
                          height={100}
                          src={form.customReviewerImagePreview}
                          alt="Custom Reviewer Image Preview"
                          className="mt-2 w-32 h-32 object-cover rounded"
                        />
                        <button
                          type="button"
                          className="btn btn-sm btn-danger position-absolute translate-middle p-0"
                          style={{ width: '20px', height: '20px', lineHeight: '18px', borderRadius: '50%', top: "82px", left: "103px" }}
                          onClick={() => handleDeleteFile("custom_reviewer_image")}

                        >
                          &times;
                        </button>
                      </div>
                    )} */}
                </div>
              </div>

              {/* Meta Title */}
              <div className="form-group mb-3 row">
                <label className="col-md-3 col-form-label">Category <span className="text-danger">*</span></label>

                <div className="col-md-9">
                  <Select
                    options={categories}
                    isClearable
                    placeholder="Select Category"
                    onChange={(selectedOption: any) => {
                      const categoryId = selectedOption ? selectedOption.value : null;

                      if (categoryId) {
                        fetchProducts(categoryId);
                      } else {
                        setProducts([]);
                      }
                    }}
                  />
                </div>
              </div>


              <div className="form-group mb-3 row">
                <label className="col-md-3 col-form-label">Product <span className="text-danger">*</span></label>
                <div className="col-md-9">
                  <Select
                    options={products}
                    isClearable
                    required
                    placeholder="Select Product"
                    value={
                      products.find((product: any) => product.value === form.product_id) ||
                      null
                    }
                    onChange={(selectedOption: any) => {
                      setForm((prev) => ({
                        ...prev,
                        product_id: selectedOption ? selectedOption.value : null,
                      }));
                    }}
                  />
                </div>
              </div>


              <div className="form-group mb-3 row">
                <label className="col-md-3 col-form-label">
                  Rating <span className="text-danger">*</span>
                </label>
                <div className="col-md-9 flex space-x-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <StarIcon
                      key={star}
                      size={20}
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          rating: star,
                        }))
                      }
                      style={{ cursor: "pointer" }}
                      color={star <= form.rating ? "#FFA500" : "#ddd"}
                    />
                  ))}
                </div>
              </div>

              {/* Meta Description */}
              <div className="form-group row">
                <label className="col-md-3 col-form-label">Date <span className="text-danger">*</span></label>
                <div className="col-md-9">
                  <div className="d-flex mb-3">
                    <div className="me-3">
                      <input
                        type="radio"
                        name="dateOption"
                        checked={useSystemDate}
                        onChange={() => setUseSystemDate(true)}
                      />{" "}
                      System Date
                    </div>
                    <div>
                      <input
                        type="radio"
                        name="dateOption"
                        checked={!useSystemDate}
                        onChange={() => setUseSystemDate(false)}
                      />{" "}
                      Select
                    </div>
                  </div>


                  {!useSystemDate && (

                    <DateRangePicker
                      value={form.range_date}
                      onChange={(range) => setForm(prev => ({ ...prev, range_date: range }))}
                      labelCol={12}
                      inputCol={12}
                      mode="single"
                      required
                    />

                  )}
                </div>
              </div>


              <div className="form-group row">
                <label className="col-md-3 col-form-label">
                  Comment <span className="text-danger">*</span>
                </label>
                <div className="col-md-9">
                  <textarea
                    name="comment"
                    rows={5}
                    value={form.comment}
                    className="form-control"
                    onChange={handleChange}
                    required
                  ></textarea>
                </div>
              </div>

              <div className="form-group row">
                <label className="col-md-3 col-form-label">Review Images</label>
                <div className="col-md-9">
                  <ImageUploader

                    multiple={false}
                    aspect={1}
                    initialFiles={form.photos ? [{ file: form.photos, preview: form.photosPreview! }] : []}
                    onChange={(file) => {
                      setForm((prev) => ({
                        ...prev,
                        photos: file as File | null, // File[], // File[] for multiple
                        photosPreview: file ? URL.createObjectURL(file as File) : null,
                      }));
                    }}
                  />
                  {/* <input
                    type="file"
                    name="photos"
                    className="form-control"
                    accept="image/*"
                    onChange={handleChange}
                    ref={bannerInputRef}
                  />
                  <small className="text-muted">Minimum: 150x150 px</small>
                  {form.photosPreview && (
                    <div>
                      <img
                        width={100}
                        height={100}
                        src={form.photosPreview}
                        alt="Photo Preview"
                        className="mt-2 w-32 h-32 object-cover rounded"
                      />
                      <button
                        type="button"
                        className="btn btn-sm btn-danger position-absolute translate-middle p-0"
                        style={{ width: '20px', height: '20px', lineHeight: '18px', borderRadius: '50%', top: "82px", left: "103px" }}
                        onClick={() => handleDeleteFile("photos")}

                      >
                        &times;
                      </button>
                    </div>
                  )} */}
                </div>
              </div>

              {/* Submit */}
              <div className="form-group mb-3 text-right">
                <button type="submit" className="btn btn-primary">
                  {submitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm mr-2"></span>
                      Saving...
                    </>
                  ) : (
                    "Save"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>

  );
}

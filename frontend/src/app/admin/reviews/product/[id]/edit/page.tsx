"use client";
import { useState, useRef, useEffect } from "react";

import { getCookie } from "cookies-next";
import { useRouter, useParams } from "next/navigation";
import { toast } from 'react-toastify';
import Select from "react-select";
import DateRangePicker from "@/components/DateRangePicker";
import { StarIcon } from "lucide-react";
import ImageUploader from "@/components/ImageUploader";

interface FormType {
  product_id: number | null;
  category_id: number | null;
  custom_reviewer_name: string | null;
  comment: string | null;
  rating: string | null;
  range_date?: string;
  type: string;
  custom_reviewer_image: File | null;
  customReviewerImagePreview?: string | null;
  photos?: File | null;
  photosPreview?: string | null;
  // add other fields here if needed
}

export default function Home() {
  const router = useRouter();
  const params = useParams();
  const { id } = params;

  const bannerInputRef = useRef<HTMLInputElement>(null);
  const [submitting, setSubmitting] = useState(false);
  const [useSystemDate, setUseSystemDate] = useState(true);
  const [categories, setCategories] = useState<{ id: number; name: string }[]>(
    []
  );

  const [products, setProducts] = useState<{ id: number; name: string }[]>(
    []
  );
  const [form, setForm] = useState<FormType>({
    product_id: null,
    category_id: null,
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


  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    const [datePart] = dateString.split(" "); // "2025-09-30"
    const [year, month, day] = datePart.split("-");
    return `${day}/${month}/${year}`;
  };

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


  useEffect(() => {
    if (!id) return;
    const fetchData = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/reviews/${id}`, {
          headers: {
            Authorization: `Bearer ${getCookie("token")}`,
          },
        });
        if (!res.ok) throw new Error("Failed to fetch");
        const data = await res.json();



        if (data.product.category_id) {
          await fetchProducts(data.product.category_id);
        }
        setForm({
          product_id: Number(data.product_id),
          custom_reviewer_name: data.custom_reviewer_name,
          comment: data.comment,
          rating: data.rating,
          type: data.type,
          range_date: data.created_at
            ? { startDate: new Date(data.created_at), endDate: new Date(data.created_at), key: "selection" }
            : null,

          category_id: Number(data.product.category_id),
          custom_reviewer_image: null as File | null,
          customReviewerImagePreview: data.photos ? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${data.custom_reviewer_image}` : "",
          photos: null as File | null,
          photosPreview: data.photos ? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${data.photos}` : "",
        });

      } catch (err) {
        console.error("Error fetching brand:", err);
      }
    };
    fetchData();
  }, [id]);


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

        const options = json.map((c: any) => ({
          value: c.id,
          label: c.name,
        }));
        setCategories(options);
      } catch (err) {
        console.error("Failed to fetch categories:", err);
      }
    };

    fetchCategories();
  }, []);

  const handleEdit = async (e: React.FormEvent) => {

    e.preventDefault();
    setSubmitting(true);
    const formData = new FormData();
    if (form.range_date) {
      formData.append("custom_date", form?.range_date?.startDate || null);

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
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/reviews/${id}`, {
        method: "PUT",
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
        toast.success('Review updated successfully!');
        router.replace("/admin/reviews/product");
      }
    } catch (err) {
      console.error("Request failed:", err);
    }
  };

  return (
    <>
      <div className="row">
        <div className="col-lg-8 mx-auto">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0 h6">Edit Custom Review</h5>
            </div>
            <div className="card-body">
              <form className="form-horizontal" onSubmit={handleEdit}>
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
                      key={form.customReviewerImagePreview}
                      multiple={false}
                      aspect={1}
                      initialFiles={form.customReviewerImagePreview ? [{ file: null, preview: form.customReviewerImagePreview }] : []}
                      onChange={(files) => {
                        if (!files) {
                          // user deleted the image
                          setForm((prev) => ({ ...prev, custom_reviewer_image: null, customReviewerImagePreview: null }));
                        } else if (Array.isArray(files)) {
                          const newFile = files[0];
                          setForm((prev) => ({
                            ...prev,
                            custom_reviewer_image: newFile instanceof File ? newFile : prev.custom_reviewer_image,
                            customReviewerImagePreview: newFile instanceof File
                              ? URL.createObjectURL(newFile)
                              : prev.customReviewerImagePreview, 
                          }));
                        } else {
                          setForm((prev) => ({
                            ...prev,
                            custom_reviewer_image: files instanceof File ? files : prev.custom_reviewer_image,
                            customReviewerImagePreview: files instanceof File
                              ? URL.createObjectURL(files)
                              : prev.customReviewerImagePreview,
                          }));
                        }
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
                      value={
                        categories.find((cat: any) => cat.value === form.category_id) || null
                      }
                      isClearable
                      placeholder="Select Category"
                      onChange={(selectedOption: any) => {
                        const categoryId = selectedOption ? selectedOption.value : null;
                        setForm((prev) => ({
                          ...prev,
                          category_id: categoryId,
                        }));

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
                        products.find(
                          (product: any) =>
                            Number(product.value) === Number(form.product_id)
                        ) || null
                      }
                      onChange={(selectedOption: any) => {
                        setForm((prev) => ({
                          ...prev,
                          product_id: selectedOption ? Number(selectedOption.value) : null,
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


                    <DateRangePicker
                      label="Date"
                      value={form.range_date}
                      onChange={(range) =>
                        setForm((prev) => ({
                          ...prev,
                          range_date: range,
                        }))
                      }
                      labelCol={12}
                      inputCol={12}
                      mode="single"
                      required
                    />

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
                      key={form.photosPreview}
                      multiple={false}
                      aspect={1}
                      initialFiles={form.photosPreview ? [{ file: null, preview: form.photosPreview }] : []}
                      onChange={(files) => {
                        if (!files) {
                          // user deleted the image
                          setForm((prev) => ({ ...prev, photos: null, photosPreview: null }));
                        } else if (Array.isArray(files)) {
                          const newFile = files[0];
                          setForm((prev) => ({
                            ...prev,
                            photos: newFile instanceof File ? newFile : prev.photos,
                            photosPreview: newFile instanceof File
                              ? URL.createObjectURL(newFile)
                              : prev.photosPreview, 
                          }));
                        } else {
                          setForm((prev) => ({
                            ...prev,
                            photos: files instanceof File ? files : prev.photos,
                            photosPreview: files instanceof File
                              ? URL.createObjectURL(files)
                              : prev.photosPreview,
                          }));
                        }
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
    </>
  );
}

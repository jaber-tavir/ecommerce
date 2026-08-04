// src/app/admin/dashboard/page.tsx
"use client";
import TextEditor from "@/components/TextEditor";
import { useEffect, useState, useRef } from "react";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import SelectField from "@/components/SelectField";
import { getCookie } from "cookies-next";
import { toast } from "react-toastify";
import PermissionGuard from "@/components/partials/PermissionGuard";
interface FormType {
    home_section_2_title: string | null;
    home_section_3_title: string | null;
    home_section_4_title: string | null;
    logoPreviews: string | null;
    logoFiles: File | null;
    contact_section_title: string | null;
    contact_section_address: string | null;
    contact_section_email_content: string | null;
    contact_section_email: string | null;
    contact_section_phone_content: string | null;
    contact_section_phone: string | null;
    link_widget_three_title: string | null;
    link_widget_two_title: string | null;
    copyright_text: string | null;
    google_play_link: string | null;
    apple_store_link: string | null;
    link_widget_title: string | null;

}
type Option = {
    label: string;
    value: number;
};
export default function Home() {
    const [filterTrigger, setFilterTrigger] = useState(0);

    const [loading, setLoading] = useState(true);
    const logoInputRef = useRef<HTMLInputElement>(null);
    const [deletedFiles, setDeletedFiles] = useState<string[]>([]);
    const [categories, setCategories] = useState<Option[]>([]);
    const [brands, setBrands] = useState<Option[]>([]);
    const [products, setProducts] = useState<Option[]>([]);
    const [selectedCategories, setSelectedCategories] = useState<any>(null);
    const [selectedBrands, setSelectedBrands] = useState<any>(null);
    const [selectedSectionTwoProducts, setSelectedSectionTwoProducts] = useState<any>(null);
    const [selectedSectionFourProducts, setSelectedSectionFourProducts] = useState<any>(null);
    const [form, setForm] = useState<FormType>({
        home_section_2_title: "",
        home_section_3_title: "",
        home_section_4_title: "",
        logoPreviews: "",
        contact_section_title: "",
        contact_section_address: "",
        contact_section_email_content: "",
        contact_section_email: "",
        contact_section_phone_content: "",
        contact_section_phone: "",
        link_widget_three_title: "",
        link_widget_two_title: "",
        copyright_text: "",
        google_play_link: "",
        apple_store_link: "",
        link_widget_title: "",
    });



    const fileInputs = useRef([]);
    const [rows, setRows] = useState([
        { title: "", content: "", filePreview: null, fileName: "", fileExt: "", fileSize: 0 }
    ]);

    const [linkWidget, setLinkWidget] = useState([{ label: "", link: "" }]);
    const addLinkWidgetOne = () => setLinkWidget([...linkWidget, { label: "", link: "" }]);
    const removeLinkWidgetOne = (index) => setLinkWidget(linkWidget.filter((_, i) => i !== index))
    const handleInputChangeLink = (index, field, value) => setLinkWidget(linkWidget.map((row, i) => i === index ? { ...row, [field]: value } : row));


    const [linkWidgetTwo, setLinkWidgetTwo] = useState([{ label: "", link: "" }]);
    const addLinkWidgetTwo = () => setLinkWidgetTwo([...linkWidgetTwo, { label: "", link: "" }]);
    const removeLinkWidgetTwo = (index) => setLinkWidgetTwo(linkWidgetTwo.filter((_, i) => i !== index))
    const handleInputChangeLinkTwo = (index, field, value) => setLinkWidgetTwo(linkWidgetTwo.map((row, i) => i === index ? { ...row, [field]: value } : row));

    const [linkWidgetThree, setLinkWidgetThree] = useState([{ label: "", link: "" }]);
    const addLinkWidgetThree = () => setLinkWidgetThree([...linkWidgetThree, { label: "", link: "" }]);
    const removeLinkWidgetThree = (index) => setLinkWidgetThree(linkWidgetThree.filter((_, i) => i !== index))
    const handleInputChangeLinkThree = (index, field, value) => setLinkWidgetThree(linkWidgetThree.map((row, i) => i === index ? { ...row, [field]: value } : row));


    const addRow = () => {
        setRows([
            ...rows,
            { title: "", content: "", filePreview: null, fileName: "", fileExt: "", fileSize: 0 }
        ]);
    };

    const removeRow = (index) => {
        const updated = [...rows];
        if (updated[index].fileName) {
            setDeletedFiles(prev => {
                const filename = updated[index].fileName;
                if (prev.includes(filename)) return prev; // prevent duplicate entry
                return [...prev, filename];
            });
        }

        updated[index] = {
            title: "",
            content: "",
            filePreview: null,
            fileName: "",
            fileExt: "",
            fileSize: 0,
        };


        setRows(rows.filter((_, i) => i !== index));
    };

    const handleInputChange = (index, field, value) => {
        const updated = [...rows];
        updated[index][field] = value;
        setRows(updated);
    };

    const handleImageChange = (index, e) => {
        const file = e.target.files[0];
        if (!file) return;

        const url = URL.createObjectURL(file);

        const name = file.name;
        const ext = name.substring(name.lastIndexOf("."));
        const title = name.replace(ext, "");
        const sizeKB = Math.round(file.size / 1024);

        const updated = [...rows];
        updated[index].filePreview = url;
        updated[index].fileName = title;
        updated[index].fileExt = ext;
        updated[index].fileSize = sizeKB;

        setRows(updated);
    };

    const removeImage = (index) => {
        const updated = [...rows];

        if (updated[index].fileName) {
            const fullName = updated[index].fileName;
            setDeletedFiles(prev => [...prev, fullName]);
        }



        updated[index].filePreview = null;
        updated[index].fileName = "";
        updated[index].fileExt = "";
        updated[index].fileSize = 0;

        setRows(updated);

        // Reset the file input
        if (fileInputs.current[index]) {
            fileInputs.current[index].value = "";
        }
    };

    // Ref for the input
    const section3InputRef = useRef<HTMLInputElement>(null);

    // State for the image
    const [section3Image, setSection3Image] = useState<{
        file?: File;
        preview?: string;
        name?: string;
        ext?: string;
    } | null>(null);

    // Handle file change
    const handleSection3ImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const ext = "." + file.name.split(".").pop();
        const name = file.name.replace(ext, "");
        const preview = URL.createObjectURL(file);

        setSection3Image({ file, preview, name, ext });
    };

    // Remove only the image
    const removeSection3Image = () => {
        if (section3Image?.preview) URL.revokeObjectURL(section3Image.preview);
        console.log(section3Image.name + section3Image.ext)
        if (section3Image?.name && section3Image?.ext) {
            const fileName = section3Image.name + section3Image.ext;
            setDeletedFiles(prev => [...prev, fileName]);
        }

        setSection3Image(null);

        // Reset the file input using ref
        if (section3InputRef.current) {
            section3InputRef.current.value = "";
        }
    };

    const handleChange = (
        e: React.ChangeEvent<
            HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        >,
    ) => {
        const { name, value, files } = e.target as HTMLInputElement;

        if (files && files.length > 0) {
            const files = Array.from(e.target.files);
            // const previews = files.map((file) => URL.createObjectURL(file));
            const previews = files.map((file) => ({
                url: URL.createObjectURL(file),    // preview image
                name: file.name.split(".")[0],     // file name without extension
                extension: "." + file.name.split(".").pop(), // ext
                size: (file.size / 1024).toFixed(1) + " KB", // size KB
                file: file
            }));

            setForm((prev) => ({
                ...prev,
                logoFiles: files,
                logoPreviews: previews,
            }));
        } else {
            setForm({ ...form, [name]: value });
        }
    };
    const handleDeleteFile = (index) => {
        setForm((prev) => {
            const removedPreview = prev.logoPreviews[index];
            if (removedPreview && removedPreview.name && removedPreview.extension) {
                // setDeletedFiles(prev => [...prev, removedPreview.name + removedPreview.extension]);
                setDeletedFiles(prev => {
                    const filename = removedPreview.name + removedPreview.extension;
                    if (prev.includes(filename)) return prev; // prevent duplicate entry
                    return [...prev, filename];
                });
            }
            if (removedPreview) URL.revokeObjectURL(removedPreview); // cleanup memory

            const newPreviews = prev.logoPreviews.filter((_, i) => i !== index);
            const newFiles = prev.logoFiles.filter((_, i) => i !== index);

            // recreate a new FileList for the input field
            const dataTransfer = new DataTransfer();
            newFiles.forEach((file) => dataTransfer.items.add(file));
            if (logoInputRef.current) logoInputRef.current.files = dataTransfer.files;

            return { ...prev, logoPreviews: newPreviews, logoFiles: newFiles };
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const formData = new FormData();

        // Section titles
        formData.append("home_section_2_title", form.home_section_2_title || "");
        formData.append("home_section_3_title", form.home_section_3_title || "");
        formData.append("home_section_4_title", form.home_section_4_title || "");

        ["contact_section_title", "contact_section_address", "contact_section_email_content", "contact_section_email",
            "contact_section_phone_content", "contact_section_phone", "link_widget_three_title", "link_widget_two_title",
            "copyright_text", "google_play_link", "apple_store_link", "link_widget_title"]
            .forEach(key => formData.append(key, form[key] || ""));


        // Section sliders (multiple images)
        rows.forEach((row, index) => {
            if (row.title && row.content) {
                formData.append(`home_section_1_image[${index}]`, fileInputs.current[index].files[0] || null);
                formData.append(`home_section_1_title[]`, row.title);
                formData.append(`home_section_1_content[]`, row.content);
            }
        });

        linkWidget.forEach(row => (formData.append('link_widget_label[]', row.label), formData.append('link_widget_link[]', row.link)));
        linkWidgetTwo.forEach(row => (formData.append('link_widget_2_label[]', row.label), formData.append('link_widget_2_link[]', row.link)));
        linkWidgetThree.forEach(row => (formData.append('link_widget_3_label[]', row.label), formData.append('link_widget_3_link[]', row.link)));

        // Logos (multiple)
        if (form.logoFiles && form.logoFiles.length > 0) {
            form.logoFiles.forEach((file, index) => {
                formData.append(`home_banners[${index}]`, file);
            });
        }
        formData.append("home_section_3_image[0]", section3Image?.file);

        deletedFiles.forEach((fileName) => {
            formData.append("deletedFiles[]", fileName);
        });

        // Multi-select fields
        if (selectedSectionTwoProducts)
            selectedSectionTwoProducts.forEach((item) =>
                formData.append("home_section_2_products[]", item.value)
            );

        if (selectedSectionFourProducts)
            selectedSectionFourProducts.forEach((item) =>
                formData.append("home_section_4_products[]", item.value)
            );

        if (selectedBrands)
            selectedBrands.forEach((item) =>
                formData.append("home_section_brands[]", item.value)
            );

        if (selectedCategories)
            selectedCategories.forEach((item) =>
                formData.append("home_section_categories[]", item.value)
            );

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/pages/appearance`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${getCookie("token")}`,
                },
                body: formData,
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Failed to update");

            toast.success("Home page updated successfully!");
            setFilterTrigger((prev) => prev + 1);
        } catch (err: any) {
            toast.error(err.message || "Something went wrong");
        }
    };


    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);

        const timeoutId = setTimeout(async () => {
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/pages/appearance`,
                    {
                        method: "GET",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${getCookie("token")}`,
                        },
                        signal: controller.signal,
                    },
                );

                const json = await res.json();
                if (!res.ok) throw new Error(`${json.message}`);

                setCategories(json.categories?.map((d: any) => ({ value: d.id, label: d.name })));
                setBrands(json.brands?.map((d: any) => ({ value: d.id, label: d.name })));
                setProducts(json.products?.map((d: any) => ({ value: d.id, label: d.name })));
                // setSettings(json.settings);
                const mapLogoPreviews = (files: string[] | undefined) => {
                    return (files || [])
                        .filter(fileName => fileName && fileName !== "null") // <-- filter out "null" or empty
                        .map(fileName => {
                            const ext = fileName.substring(fileName.lastIndexOf('.'));
                            const name = fileName.replace(ext, '');
                            return {
                                url: `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${fileName}`,
                                name,
                                extension: ext,
                                size: "", // optional
                            };
                        });
                };
                setForm({
                    home_section_2_title: json?.settings?.home_section_2_title || "",
                    home_section_3_title: json?.settings?.home_section_3_title || "",
                    home_section_4_title: json?.settings?.home_section_4_title || "",
                    logoPreviews: mapLogoPreviews(json?.settings?.home_banners || []),
                    logoFiles: [],
                    contact_section_title: json?.settings?.contact_section_title,
                    contact_section_address: json?.settings?.contact_section_address,
                    contact_section_email_content: json?.settings?.contact_section_email_content,
                    contact_section_email: json?.settings?.contact_section_email,
                    contact_section_phone_content: json?.settings?.contact_section_phone_content,
                    contact_section_phone: json?.settings?.contact_section_phone,
                    link_widget_three_title: json?.settings?.link_widget_three_title,
                    link_widget_two_title: json?.settings?.link_widget_two_title,
                    copyright_text: json?.settings?.copyright_text,
                    google_play_link: json?.settings?.google_play_link,
                    apple_store_link: json?.settings?.apple_store_link,
                    link_widget_title: json?.settings?.link_widget_title,
                });

                const titles = json.settings.home_section_1_title || [];
                const contents = json.settings.home_section_1_content || [];
                const images = json.settings.home_section_1_image || [];

                // Merge into rows
                const mergedRows = Array.from({ length: Math.max(titles.length, contents.length, images.length) }, (_, i) => ({
                    title: titles[i] || "",   // fallback to empty string
                    content: contents[i] || "",
                    filePreview: images[i] && images[i] !== "null" ? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${images[i]}` : null, // full path for preview
                    fileName: images[i] && images[i] !== "null" ? images[i] : "",
                    fileExt: images[i] && images[i] !== "null" ? `.${images[i].split('.').pop()}` : "",
                    fileSize: "" // you can calculate if needed
                }));

                setRows(mergedRows);

                const imagesSection3 = json.settings.home_section_3_image || [];
                setSection3Image({
                    preview: imagesSection3[0] && imagesSection3[0] !== "null"
                        ? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${imagesSection3[0]}`
                        : null,
                    name: imagesSection3[0] && imagesSection3[0] !== "null" ? imagesSection3[0].replace(/\.[^/.]+$/, "") : "",
                    ext: imagesSection3[0] && imagesSection3[0] !== "null" ? "." + imagesSection3[0].split(".").pop() : "",
                });

                const mergeLinks = (labels = [], links = []) =>
                    Array.from({ length: Math.max(labels.length, links.length) }, (_, i) => ({
                        label: labels[i] || "",
                        link: links[i] || ""
                    }));

                // Get link arrays from JSON
                const { settings } = json;
                setLinkWidget(mergeLinks(settings.link_widget_label, settings.link_widget_link));
                setLinkWidgetTwo(mergeLinks(settings.link_widget_2_label, settings.link_widget_2_link));
                setLinkWidgetThree(mergeLinks(settings.link_widget_3_label, settings.link_widget_3_link));



                setSelectedBrands(
                    json?.settings?.home_section_brands?.map((idStr: string) => {
                        const data = json.brands?.find(b => b.id.toString() === idStr); // compare as string
                        return data ? { value: data.id, label: data.name } : null;
                    }).filter(Boolean)
                );
                setSelectedCategories(
                    json?.settings?.home_section_categories?.map((idStr: string) => {
                        const data = json.categories?.find(b => b.id.toString() === idStr); // compare as string
                        return data ? { value: data.id, label: data.name } : null;
                    }).filter(Boolean)
                );
                setSelectedSectionTwoProducts(
                    json?.settings?.home_section_2_products?.map((idStr: string) => {
                        const data = json.products?.find(b => b.id.toString() === idStr); // compare as string
                        return data ? { value: data.id, label: data.name } : null;
                    }).filter(Boolean)
                );
                setSelectedSectionFourProducts(
                    json?.settings?.home_section_4_products?.map((idStr: string) => {
                        const data = json.products?.find(b => b.id.toString() === idStr); // compare as string
                        return data ? { value: data.id, label: data.name } : null;
                    }).filter(Boolean)
                );
            } catch (err: any) {
                if (err.name !== "AbortError") {
                    toast.error("Failed to fetch requests");
                }
            } finally {
                setLoading(false);
            }
        }, 300); // debounce 300ms

        return () => {
            clearTimeout(timeoutId);
            controller.abort();
        };
    }, [filterTrigger]);

    return (
        <PermissionGuard permission="appearance">
        <>
            <div className='card border-0 shadow-sm rounded-3 overflow-hidden mb-3'>
                <div
                    className='card-header bg-white py-2 d-flex flex-wrap align-items-center justify-content-between'
                    style={{ borderBottom: "1px solid #e9ecef" }}>
                    <div className='d-flex align-items-center'>
                        <div className='bg-success bg-opacity-10 p-2 rounded-circle me-2'></div>
                        <div>
                            <h5 className='mb-0 fw-semibold'>Home Page Settings</h5>
                        </div>
                    </div>
                </div>
            </div>
            <div className="">
                <form onSubmit={handleSubmit}>
                    <div className='card-body p-0'>
                        <div className='p-3'>
                            <div className="card border-bottom">
                                <div className="card-header c-pointer" data-toggle="collapse" data-target="#collapseHomeSlider"
                                    aria-expanded="true" aria-controls="collapseHomeSlider">
                                    <h6 className="my-2">Home Page Main Sliders</h6>
                                    <i className="las la-angle-down opacity-60 fs-20"></i>
                                </div>
                                <div id="collapseHomeSlider" className="" data-parent="#accordionExample">
                                    <div className="card-body">

                                        <div className="form-group row gutters-10 border-bottom pb-4 mb-4">
                                            <div className="col-lg-3">
                                                <label className="from-label d-block">Sliders Images</label>
                                                <small>Recommended size 1300x350</small>
                                            </div>
                                            <div className="col-lg-9">
                                                <div className="home-slider-1-target">
                                                    <div className="row">
                                                        <div className="col-12">
                                                            <div className="form-group">
                                                                <input
                                                                    type='file'
                                                                    name='logo'
                                                                    multiple
                                                                    className='form-control mt-3'
                                                                    accept=".jpg,.jpeg,image/jpeg" 
                                                                    onChange={handleChange}
                                                                    ref={logoInputRef}
                                                                />
                                                            </div>
                                                        </div>
                                                        {form.logoPreviews && form.logoPreviews.length > 0 && (
                                                            form.logoPreviews.map((preview, index) => (
                                                                <div className="file-preview box sm col-2 mr-2" key={index}>
                                                                    <div className="d-flex justify-content-between align-items-center mt-2 file-preview-item">

                                                                        <div className="align-items-center align-self-stretch d-flex justify-content-center thumb">
                                                                            <img
                                                                                src={preview.url}
                                                                                className="img-fit"
                                                                            />
                                                                        </div>

                                                                        <div className="col body">
                                                                            <h6 className="d-flex">
                                                                                <span className="text-truncate title">{preview.name}</span>
                                                                                <span className="ext flex-shrink-0">{preview.extension}</span>
                                                                            </h6>
                                                                            <p>{preview.size}</p>
                                                                        </div>

                                                                        <div className="remove">
                                                                            <button
                                                                                className="btn btn-sm btn-link remove-attachment"
                                                                                type="button"
                                                                                onClick={() => handleDeleteFile(index)}
                                                                            >
                                                                                <i className="la la-close"></i>
                                                                            </button>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            ))
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="text-right">
                                            <button type="submit" className="btn btn-primary">Update</button>
                                        </div>

                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className='card-body p-0'>
                        <div className='p-3'>
                            <div className="card border-bottom">
                                <div className="card-header c-pointer" data-toggle="collapse" data-target="#collapseHomeSlider"
                                    aria-expanded="true" aria-controls="collapseHomeSlider">
                                    <h6 className="my-2">Home Page After Slider Content</h6>
                                    <i className="las la-angle-down opacity-60 fs-20"></i>
                                </div>
                                <div id="collapseHomeSlider" className="" data-parent="#accordionExample">
                                    <div className="card-body">

                                        <div className="form-group row gutters-10 border-bottom pb-4 mb-4">
                                            <div className="col-lg-3">
                                                <label className="from-label d-block">Content</label>
                                            </div>
                                            <div className="col-lg-9 p-0">
                                                <div className="home-slider-1-target">

                                                    {rows.map((row, index) => (
                                                        <div className="row mb-3" key={index}>

                                                            {/* IMAGE UPLOADER */}
                                                            <div className="col-lg-4 p-0">
                                                                <div className="form-group">

                                                                    <input
                                                                        type="file"
                                                                        accept="image/*"
                                                                        className="form-control"
                                                                        onChange={(e) => handleImageChange(index, e)}
                                                                        ref={(el) => (fileInputs.current[index] = el)}
                                                                    />
                                                                </div>

                                                                {/* Preview Box */}
                                                                {row.filePreview && (
                                                                    <div className="file-preview box sm mt-2">
                                                                        <div className="d-flex justify-content-between align-items-center file-preview-item">

                                                                            <div className="thumb d-flex align-items-center justify-content-center">
                                                                                <img src={row.filePreview} className="img-fit" />
                                                                            </div>

                                                                            <div className="col body">
                                                                                <h6 className="d-flex">
                                                                                    <span className="text-truncate title">{row.fileName}</span>
                                                                                    <span className="ext flex-shrink-0">{row.fileExt}</span>
                                                                                </h6>
                                                                                <p>{row.fileSize ? row.fileSize + " KB" : ""} </p>
                                                                            </div>

                                                                            <div className="remove">
                                                                                <button
                                                                                    className="btn btn-sm btn-link remove-attachment"
                                                                                    type="button"
                                                                                    onClick={() => removeImage(index)}
                                                                                >
                                                                                    <i className="la la-close"></i>
                                                                                </button>
                                                                            </div>

                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </div>

                                                            {/* TITLE */}
                                                            <div className="col-lg-3">
                                                                <input
                                                                    type="text"
                                                                    placeholder="Title"
                                                                    value={row.title}
                                                                    onChange={(e) => handleInputChange(index, "title", e.target.value)}
                                                                    className="form-control"
                                                                />
                                                            </div>

                                                            {/* CONTENT */}
                                                            <div className="col-lg-3 p-0">
                                                                <input
                                                                    type="text"
                                                                    placeholder="Content"
                                                                    value={row.content}
                                                                    onChange={(e) => handleInputChange(index, "content", e.target.value)}
                                                                    className="form-control"
                                                                />
                                                            </div>

                                                            {/* DELETE ROW BUTTON */}
                                                            <div className="col-auto">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => removeRow(index)}
                                                                    className="mt-1 btn btn-icon btn-circle btn-sm btn-soft-danger"
                                                                >
                                                                    <i className="las la-times"></i>
                                                                </button>
                                                            </div>

                                                        </div>
                                                    ))}

                                                </div>

                                                <div className="text-right mr-5">
                                                    <button type="button" onClick={addRow} className="btn btn-soft-secondary btn-sm">
                                                        Add New
                                                    </button>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="text-right">
                                            <button type="submit" className="btn btn-primary">Update</button>
                                        </div>

                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className='card-body p-0'>
                        <div className='p-3'>
                            <div className="card border-bottom">
                                <div className="card-header c-pointer" data-toggle="collapse" data-target="#collapseHomeSlider"
                                    aria-expanded="true" aria-controls="collapseHomeSlider">
                                    <h6 className="my-2">Section 2</h6>
                                    <i className="las la-angle-down opacity-60 fs-20"></i>
                                </div>
                                <div id="collapseHomeSlider" className="" data-parent="#accordionExample">
                                    <div className="card-body">

                                        <div className="form-group row gutters-10 border-bottom pb-4 mb-4">
                                            <div className="col-lg-3">
                                                <label className="from-label d-block">Section Title</label>
                                            </div>
                                            <div className="col-lg-9 mb-3">
                                                <div className="home-slider-1-target">
                                                    <input type="text" className="form-control" placeholder="Section Title" name="home_section_2_title" value={form.home_section_2_title || ""}
                                                        onChange={(e) => setForm({ ...form, home_section_2_title: e.target.value })} />
                                                </div>
                                            </div>
                                            <div className="col-lg-3">
                                                <label className="from-label d-block">Section Products</label>
                                            </div>
                                            <div className="col-lg-9">
                                                <SelectField
                                                    className="form-control form-control-lg"
                                                    name="home_section_2_product[]"
                                                    options={products}
                                                    value={selectedSectionTwoProducts}
                                                    onChange={(selected) => setSelectedSectionTwoProducts(selected)}
                                                    placeholder="Nothing Selected"
                                                    isClearable
                                                    labelCol={0}
                                                    inputCol={12}
                                                    isMulti
                                                />
                                            </div>
                                        </div>


                                        <div className="text-right">
                                            <button type="submit" className="btn btn-primary">Update</button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className='card-body p-0'>
                        <div className='p-3'>
                            <div className="card border-bottom">
                                <div className="card-header c-pointer" data-toggle="collapse" data-target="#collapseHomeSlider"
                                    aria-expanded="true" aria-controls="collapseHomeSlider">
                                    <h6 className="my-2">Section 3</h6>
                                    <i className="las la-angle-down opacity-60 fs-20"></i>
                                </div>
                                <div id="collapseHomeSlider" className="" data-parent="#accordionExample">
                                    <div className="card-body">

                                        <div className="form-group row gutters-10 border-bottom pb-4 mb-4">
                                            <div className="col-lg-3">
                                                <label className="from-label d-block">Section Title</label>
                                            </div>
                                            <div className="col-lg-9 mb-3">
                                                <div className="home-slider-1-target">
                                                    <input type="text" className="form-control" placeholder="Section Title" name="home_section_3_title" value={form.home_section_3_title || ""}
                                                        onChange={(e) => setForm({ ...form, home_section_3_title: e.target.value })} />

                                                </div>
                                            </div>
                                            <div className="col-lg-3">
                                                <label className="from-label d-block">Banner</label>
                                                <small>Recommended size 1300x350</small>
                                            </div>
                                            <div className="col-lg-9">
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    className="form-control"
                                                    onChange={handleSection3ImageChange}
                                                    ref={section3InputRef}
                                                />

                                                {section3Image?.preview && (
                                                    <div className="file-preview box sm mt-2">
                                                        <div className="d-flex justify-content-between align-items-center file-preview-item">
                                                            <div className="thumb d-flex align-items-center justify-content-center">
                                                                <img src={section3Image.preview} className="img-fit" />
                                                            </div>
                                                            <div className="col body">
                                                                <h6 className="d-flex">
                                                                    <span className="text-truncate title">{section3Image.name}</span>
                                                                    <span className="ext flex-shrink-0">{section3Image.ext}</span>
                                                                </h6>
                                                            </div>
                                                            <div className="remove">
                                                                <button
                                                                    type="button"
                                                                    className="btn btn-sm btn-link remove-attachment"
                                                                    onClick={removeSection3Image}
                                                                >
                                                                    <i className="la la-close"></i>
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>


                                        <div className="text-right">
                                            <button type="submit" className="btn btn-primary">Update</button>
                                        </div>

                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className='card-body p-0'>
                        <div className='p-3'>
                            <div className="card border-bottom">
                                <div className="card-header c-pointer" data-toggle="collapse" data-target="#collapseHomeSlider"
                                    aria-expanded="true" aria-controls="collapseHomeSlider">
                                    <h6 className="my-2">Section 4</h6>
                                    <i className="las la-angle-down opacity-60 fs-20"></i>
                                </div>
                                <div id="collapseHomeSlider" className="" data-parent="#accordionExample">
                                    <div className="card-body">
                                        <div className="form-group row gutters-10 border-bottom pb-4 mb-4">
                                            <div className="col-lg-3">
                                                <label className="from-label d-block">Section Title</label>
                                            </div>
                                            <div className="col-lg-9 mb-3">
                                                <div className="home-slider-1-target">
                                                    <input type="text" className="form-control" placeholder="Section Title" name="home_section_4_title" value={form.home_section_4_title || ""}
                                                        onChange={(e) => setForm({ ...form, home_section_4_title: e.target.value })} />

                                                </div>
                                            </div>
                                            <div className="col-lg-3">
                                                <label className="from-label d-block">Section Products</label>
                                            </div>
                                            <div className="col-lg-9">
                                                <SelectField
                                                    className="form-control form-control-lg"
                                                    name="home_section_4_product[]"
                                                    options={products}
                                                    value={selectedSectionFourProducts}
                                                    onChange={(selected) => setSelectedSectionFourProducts(selected)}
                                                    placeholder="Nothing Selected"
                                                    isClearable
                                                    labelCol={0}
                                                    inputCol={12}
                                                    isMulti
                                                />
                                            </div>
                                        </div>


                                        <div className="text-right">
                                            <button type="submit" className="btn btn-primary">Update</button>
                                        </div>

                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className='card-body p-0'>
                        <div className='p-3'>
                            <div className="card border-bottom">
                                <div className="card-header c-pointer" data-toggle="collapse" data-target="#collapseHomeSlider"
                                    aria-expanded="true" aria-controls="collapseHomeSlider">
                                    <h6 className="my-2">Popular Brands</h6>
                                    <i className="las la-angle-down opacity-60 fs-20"></i>
                                </div>
                                <div id="collapseHomeSlider" className="" data-parent="#accordionExample">
                                    <div className="card-body">
                                        <div className="form-group row gutters-10 border-bottom pb-4 mb-4">
                                            <div className="col-lg-3">
                                                <label className="from-label d-block">Select Brands</label>
                                            </div>
                                            <div className="col-lg-9">
                                                <SelectField
                                                    className="form-control form-control-lg"
                                                    name="home_section_brand[]"
                                                    options={brands}
                                                    value={selectedBrands}
                                                    onChange={(selected) => setSelectedBrands(selected)}
                                                    placeholder="Nothing Selected"
                                                    isClearable
                                                    labelCol={0}
                                                    inputCol={12}
                                                    isMulti
                                                />
                                            </div>

                                        </div>


                                        <div className="text-right">
                                            <button type="submit" className="btn btn-primary">Update</button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className='card-body p-0'>
                        <div className='p-3'>
                            <div className="card border-bottom">
                                <div className="card-header c-pointer" data-toggle="collapse" data-target="#collapseHomeSlider"
                                    aria-expanded="true" aria-controls="collapseHomeSlider">
                                    <h6 className="my-2">Popular Categories</h6>
                                    <i className="las la-angle-down opacity-60 fs-20"></i>
                                </div>
                                <div id="collapseHomeSlider" className="" data-parent="#accordionExample">
                                    <div className="card-body">

                                        <div className="form-group row gutters-10 border-bottom pb-4 mb-4">
                                            <div className="col-lg-3">
                                                <label className="from-label d-block">Select Categories</label>
                                            </div>
                                            <div className="col-lg-9">
                                                <SelectField
                                                    className="form-control form-control-lg"
                                                    name="home_section_category[]"
                                                    options={categories}
                                                    value={selectedCategories}
                                                    onChange={(selected) => setSelectedCategories(selected)}
                                                    placeholder="Nothing Selected"
                                                    isClearable
                                                    labelCol={0}
                                                    inputCol={12}
                                                    isMulti
                                                />
                                            </div>

                                        </div>


                                        <div className="text-right">
                                            <button type="submit" className="btn btn-primary">Update</button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className='card-body p-0'>
                        <div className='p-3'>
                            <div className="card border-bottom">
                                <div className="card-header c-pointer" data-toggle="collapse" data-target="#collapseHomeSlider"
                                    aria-expanded="true" aria-controls="collapseHomeSlider">
                                    <h6 className="my-2">Contact Info Widget</h6>
                                    <i className="las la-angle-down opacity-60 fs-20"></i>
                                </div>
                                <div id="collapseHomeSlider" className="" data-parent="#accordionExample">
                                    <div className="card-body">
                                        <div className="form-group row gutters-10 border-bottom pb-4 mb-4">
                                            <div className="col-lg-3 mb-3">
                                                <label className="from-label d-block">Title</label>
                                            </div>
                                            <div className="col-lg-9 mb-3">
                                                <div className="home-slider-1-target">
                                                    <input type="text" className="form-control" name="contact_section_title" value={form.contact_section_title || ""}
                                                        onChange={(e) => setForm({ ...form, contact_section_title: e.target.value })} />

                                                </div>
                                            </div>
                                            <div className="col-lg-3 mb-4">
                                                <label className="from-label d-block">Address</label>
                                            </div>
                                            <div className="col-lg-9 mb-4">
                                                {/* <input type="text" className="form-control" name="contact_section_address" value={form.contact_section_address || ""}
                                                    onChange={(e) => setForm({ ...form, contact_section_address: e.target.value })} /> */}

                                                    <TextEditor
                                                    // className="form-control"
                                                    
                                                    content={form.contact_section_address || ""}
                                                    onUpdate={(value) =>
                                                        setForm((prev) => ({ ...prev, contact_section_address: value }))
                                                    }
                                                    placeholder='Write your copyright text...'
                                                />
                                            </div>
                                            <div className="col-lg-3 mb-3">
                                                <label className="from-label d-block">Email Content</label>
                                            </div>
                                            <div className="col-lg-9 mb-3">
                                                <input type="text" className="form-control" name="contact_section_email_content" value={form.contact_section_email_content || ""}
                                                    onChange={(e) => setForm({ ...form, contact_section_email_content: e.target.value })} />
                                            </div>
                                            <div className="col-lg-3 mb-3">
                                                <label className="from-label d-block">Email</label>
                                            </div>
                                            <div className="col-lg-9 mb-3">
                                                <input type="text" className="form-control" name="contact_section_email" value={form.contact_section_email || ""}
                                                    onChange={(e) => setForm({ ...form, contact_section_email: e.target.value })} />
                                            </div>

                                            <div className="col-lg-3 mb-3">
                                                <label className="from-label d-block">Phone Content</label>
                                            </div>
                                            <div className="col-lg-9 mb-3">
                                                <input type="text" className="form-control" name="contact_section_phone_content" value={form.contact_section_phone_content || ""}
                                                    onChange={(e) => setForm({ ...form, contact_section_phone_content: e.target.value })} />
                                            </div>
                                            <div className="col-lg-3 mb-3">
                                                <label className="from-label d-block">Phone</label>
                                            </div>
                                            <div className="col-lg-9 mb-3">
                                                <input type="text" className="form-control" name="contact_section_phone" value={form.contact_section_phone || ""}
                                                    onChange={(e) => setForm({ ...form, contact_section_phone: e.target.value })} />
                                            </div>
                                        </div>


                                        <div className="text-right">
                                            <button type="submit" className="btn btn-primary">Update</button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className='card-body p-0'>
                        <div className='p-3'>
                            <div className="card border-bottom">
                                <div className="card-header c-pointer" data-toggle="collapse" data-target="#collapseHomeSlider"
                                    aria-expanded="true" aria-controls="collapseHomeSlider">
                                    <h6 className="my-2">Link Widget One</h6>
                                    <i className="las la-angle-down opacity-60 fs-20"></i>
                                </div>
                                <div id="collapseHomeSlider" className="" data-parent="#accordionExample">
                                    <div className="card-body">

                                        <div className="form-group row gutters-10 border-bottom pb-4 mb-4">
                                            <div className="col-lg-12">
                                                <label className="from-label d-block">Title</label>
                                            </div>
                                            <div className="col-lg-12 mb-3">
                                                <div className="home-slider-1-target">
                                                    <input type="text" className="form-control" name="link_widget_title" value={form.link_widget_title || ""}
                                                        onChange={(e) => setForm({ ...form, link_widget_title: e.target.value })} />

                                                </div>
                                            </div>
                                            <div className="col-lg-12">
                                                <label className="from-label d-block">Label-Links</label>
                                            </div>

                                            <div className="col-lg-12">
                                                <div className="home-slider-1-target">
                                                    {linkWidget.map((row, index) => (
                                                        <div className="row mb-3" key={index}>

                                                            {/* TITLE */}
                                                            <div className="col-lg-5">
                                                                <input
                                                                    type="text"
                                                                    placeholder="Label"
                                                                    value={row.label}
                                                                    onChange={(e) => handleInputChangeLink(index, "label", e.target.value)}
                                                                    className="form-control"
                                                                />
                                                            </div>

                                                            {/* CONTENT */}
                                                            <div className="col-lg-5 p-0">
                                                                <input
                                                                    type="url"
                                                                    placeholder="http://"
                                                                    value={row.link}
                                                                    onChange={(e) => handleInputChangeLink(index, "link", e.target.value)}
                                                                    className="form-control"
                                                                />
                                                            </div>

                                                            {/* DELETE ROW BUTTON */}
                                                            <div className="col-auto">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => removeLinkWidgetOne(index)}
                                                                    className="mt-1 btn btn-icon btn-circle btn-sm btn-soft-danger"
                                                                >
                                                                    <i className="las la-times"></i>
                                                                </button>
                                                            </div>

                                                        </div>
                                                    ))}

                                                </div>

                                                <div className="text-right mr-5">
                                                    <button type="button" onClick={addLinkWidgetOne} className="btn btn-soft-secondary btn-sm">
                                                        Add New
                                                    </button>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="text-right">
                                            <button type="submit" className="btn btn-primary">Update</button>
                                        </div>

                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className='card-body p-0'>
                        <div className='p-3'>
                            <div className="card border-bottom">
                                <div className="card-header c-pointer" data-toggle="collapse" data-target="#collapseHomeSlider"
                                    aria-expanded="true" aria-controls="collapseHomeSlider">
                                    <h6 className="my-2">Link Widget Two</h6>
                                    <i className="las la-angle-down opacity-60 fs-20"></i>
                                </div>
                                <div id="collapseHomeSlider" className="" data-parent="#accordionExample">
                                    <div className="card-body">

                                        <div className="form-group row gutters-10 border-bottom pb-4 mb-4">
                                            <div className="col-lg-12">
                                                <label className="from-label d-block">Title</label>
                                            </div>
                                            <div className="col-lg-12 mb-3">
                                                <div className="home-slider-1-target">
                                                    <input type="text" className="form-control" name="link_widget_two_title" value={form.link_widget_two_title || ""}
                                                        onChange={(e) => setForm({ ...form, link_widget_two_title: e.target.value })} />

                                                </div>
                                            </div>
                                            <div className="col-lg-12">
                                                <label className="from-label d-block">Label-Links</label>
                                            </div>

                                            <div className="col-lg-12">
                                                <div className="home-slider-1-target">
                                                    {linkWidgetTwo.map((row, index) => (
                                                        <div className="row mb-3" key={index}>

                                                            {/* TITLE */}
                                                            <div className="col-lg-5">
                                                                <input
                                                                    type="text"
                                                                    placeholder="Label"
                                                                    value={row.label}
                                                                    onChange={(e) => handleInputChangeLinkTwo(index, "label", e.target.value)}
                                                                    className="form-control"
                                                                />
                                                            </div>

                                                            {/* CONTENT */}
                                                            <div className="col-lg-5 p-0">
                                                                <input
                                                                    type="url"
                                                                    placeholder="http://"
                                                                    value={row.link}
                                                                    onChange={(e) => handleInputChangeLinkTwo(index, "link", e.target.value)}
                                                                    className="form-control"
                                                                />
                                                            </div>

                                                            {/* DELETE ROW BUTTON */}
                                                            <div className="col-auto">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => removeLinkWidgetTwo(index)}
                                                                    className="mt-1 btn btn-icon btn-circle btn-sm btn-soft-danger"
                                                                >
                                                                    <i className="las la-times"></i>
                                                                </button>
                                                            </div>

                                                        </div>
                                                    ))}

                                                </div>

                                                <div className="text-right mr-5">
                                                    <button type="button" onClick={addLinkWidgetTwo} className="btn btn-soft-secondary btn-sm">
                                                        Add New
                                                    </button>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="text-right">
                                            <button type="submit" className="btn btn-primary">Update</button>
                                        </div>

                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className='card-body p-0'>
                        <div className='p-3'>
                            <div className="card border-bottom">
                                <div className="card-header c-pointer" data-toggle="collapse" data-target="#collapseHomeSlider"
                                    aria-expanded="true" aria-controls="collapseHomeSlider">
                                    <h6 className="my-2">Link Widget Three</h6>
                                    <i className="las la-angle-down opacity-60 fs-20"></i>
                                </div>
                                <div id="collapseHomeSlider" className="" data-parent="#accordionExample">
                                    <div className="card-body">

                                        <div className="form-group row gutters-10 border-bottom pb-4 mb-4">
                                            <div className="col-lg-12">
                                                <label className="from-label d-block">Title</label>
                                            </div>
                                            <div className="col-lg-12 mb-3">
                                                <div className="home-slider-1-target">
                                                    <input type="text" className="form-control" name="link_widget_three_title" value={form.link_widget_three_title || ""}
                                                        onChange={(e) => setForm({ ...form, link_widget_three_title: e.target.value })} />

                                                </div>
                                            </div>
                                            <div className="col-lg-12">
                                                <label className="from-label d-block">Label-Links</label>
                                            </div>

                                            <div className="col-lg-12">
                                                <div className="home-slider-1-target">
                                                    {linkWidgetThree.map((row, index) => (
                                                        <div className="row mb-3" key={index}>

                                                            {/* TITLE */}
                                                            <div className="col-lg-5">
                                                                <input
                                                                    type="text"
                                                                    placeholder="Label"
                                                                    value={row.label}
                                                                    onChange={(e) => handleInputChangeLinkThree(index, "label", e.target.value)}
                                                                    className="form-control"
                                                                />
                                                            </div>

                                                            {/* CONTENT */}
                                                            <div className="col-lg-5 p-0">
                                                                <input
                                                                    type="url"
                                                                    placeholder="http://"
                                                                    value={row.link}
                                                                    onChange={(e) => handleInputChangeLinkThree(index, "link", e.target.value)}
                                                                    className="form-control"
                                                                />
                                                            </div>

                                                            {/* DELETE ROW BUTTON */}
                                                            <div className="col-auto">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => removeLinkWidgetThree(index)}
                                                                    className="mt-1 btn btn-icon btn-circle btn-sm btn-soft-danger"
                                                                >
                                                                    <i className="las la-times"></i>
                                                                </button>
                                                            </div>

                                                        </div>
                                                    ))}

                                                </div>

                                                <div className="text-right mr-5">
                                                    <button type="button" onClick={addLinkWidgetThree} className="btn btn-soft-secondary btn-sm">
                                                        Add New
                                                    </button>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="text-right">
                                            <button type="submit" className="btn btn-primary">Update</button>
                                        </div>

                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className='card-body p-0'>
                        <div className='p-3'>
                            <div className="card border-bottom">
                                <div className="card-header c-pointer" data-toggle="collapse" data-target="#collapseHomeSlider"
                                    aria-expanded="true" aria-controls="collapseHomeSlider">
                                    <h6 className="my-2">Copyright Widget & Download App Link</h6>
                                    <i className="las la-angle-down opacity-60 fs-20"></i>
                                </div>
                                <div id="collapseHomeSlider" className="" data-parent="#accordionExample">
                                    <div className="card-body">
                                        <div className="form-group row gutters-10 border-bottom pb-4 mb-4">
                                            <div className="col-lg-3 mb-3">
                                                <label className="from-label d-block">Copyright Text</label>
                                            </div>
                                            <div className="col-lg-9 mb-5">
                                                <TextEditor
                                                    // className="form-control"
                                                    content={form.copyright_text || ""}
                                                    onUpdate={(value) =>
                                                        setForm((prev) => ({ ...prev, copyright_text: value }))
                                                    }
                                                    placeholder='Write your copyright text...'
                                                />
                                                {/* <input
                                                    type="text"
                                                    placeholder=""
                                                    value={form.copyright_text || ""}
                                                    onChange={(e) => setForm({ ...form, copyright_text: e.target.value })}
                                                    className="form-control" /> */}
                                            </div>
                                            <div className="col-lg-3 mb-3">
                                                <label className="from-label d-block">Google Play Link</label>
                                            </div>
                                            <div className="col-lg-9 mb-3">
                                                <input
                                                    type="url"
                                                    placeholder="http://"
                                                    value={form.google_play_link || ""}
                                                    onChange={(e) => setForm({ ...form, google_play_link: e.target.value })}
                                                    className="form-control" />
                                            </div>
                                            <div className="col-lg-3 mb-3">
                                                <label className="from-label d-block">Apple Store Link</label>
                                            </div>
                                            <div className="col-lg-9 mb-3">
                                                <input
                                                    type="url"
                                                    placeholder="http://"
                                                    value={form.apple_store_link || ""}
                                                    onChange={(e) => setForm({ ...form, apple_store_link: e.target.value })}
                                                    className="form-control" />
                                            </div>

                                        </div>


                                        <div className="text-right">
                                            <button type="submit" className="btn btn-primary">Update</button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </>
        </PermissionGuard>
    );
}

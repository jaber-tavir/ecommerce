"use client";

import { CloudUpload } from "lucide-react";
import React, { useState, useRef } from "react";
import Cropper from "react-easy-crop";

interface ImageUploaderProps {
    multiple?: boolean;               // allow multiple images
    aspect?: number;                  // crop ratio (1 = square)
    onChange: (files: File[] | File | null) => void;
    accept?: string;                  // default ".jpg,.jpeg,image/jpeg"
    initialFiles?: { file: File; preview: string }[]; // optional initial files
}

export default function ImageUploader({
    multiple = false,
    aspect = 1,
    onChange,
    accept = ".jpg,.jpeg,image/jpeg",
    initialFiles = [],
}: ImageUploaderProps) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [files, setFiles] = useState<{ file: File; preview: string }[]>(initialFiles);

    // Cropper state
    const [cropFile, setCropFile] = useState<{ file: File; index: number } | null>(null);
    const [cropUrl, setCropUrl] = useState<string | null>(null);
    const [showCropper, setShowCropper] = useState(false);
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null);

    /** Handle file selection */
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;

        const selectedFiles = Array.from(e.target.files);

        if (!multiple) {
            // single file: open cropper directly
            const file = selectedFiles[0];
            setCropFile({ file, index: 0 });
            setCropUrl(URL.createObjectURL(file));
            setShowCropper(true);
        } else {
            // multiple files: add previews
            const newFiles = selectedFiles.map((file) => ({
                file,
                preview: URL.createObjectURL(file),
            }));
            const updatedFiles = [...files, ...newFiles];
            setFiles(updatedFiles);
            onChange(updatedFiles.map((f) => f.file));
        }

        e.target.value = ""; // reset input
    };

    /** Delete image */
    const handleDelete = (index: number) => {
        const updated = [...files];
        updated.splice(index, 1);
        setFiles(updated);
        onChange(multiple ? updated.map(f => f.file) : null);
    };

    /** Open cropper for a specific image */
    const handleCropClick = (index: number) => {
        setCropFile({ file: files[index].file, index });
        setCropUrl(files[index].preview);
        setShowCropper(true);
    };

    /** Save crop */
    const OldhandleCropSave = async () => {
        if (!cropFile || cropFile.index === undefined || !croppedAreaPixels || !cropUrl) return;

        const croppedBase64 = await getCroppedImg(cropUrl, croppedAreaPixels);
        const croppedFile = dataURLtoFile(croppedBase64, cropFile.file.name);

        const updatedFiles = [...files];
        updatedFiles[cropFile.index] = { file: croppedFile, preview: croppedBase64 };
        setFiles(updatedFiles);

        // update parent
        onChange(multiple ? updatedFiles.map(f => f.file) : croppedFile);

        // close modal
        setShowCropper(false);
        setCropFile(null);
        setCropUrl(null);
    };

    const handleCropSave = async () => {
        if (!cropFile || !croppedAreaPixels || !cropUrl) return;

        const croppedBase64 = await getCroppedImg(cropUrl, croppedAreaPixels);

        // Use a fallback filename if cropFile.file is null
        const filename =
            cropFile.file?.name || cropUrl.split("/").pop() || "cropped-image.jpg";

        const croppedFile = dataURLtoFile(croppedBase64, filename);

        const updatedFiles = [...files];
        updatedFiles[cropFile.index] = { file: croppedFile, preview: croppedBase64 };
        setFiles(updatedFiles);

        onChange(multiple ? updatedFiles.map(f => f.file) : croppedFile);

        setShowCropper(false);
        setCropFile(null);
        setCropUrl(null);
    };

    return (
        <div>
            <div className="d-flex flex-wrap gap-2 mb-2 justify-content-center">
                {files.length === 0 && (
                    <div className='py-4 text-center w-100'>
                        <CloudUpload className='text-muted mb-2 m-auto' size={48} />
                        <div className='text-muted'>Click to upload image</div>
                    </div>
                )}
                {files.map((f, idx) => (
                    <div key={idx} className="position-relative">
                        <img
                            src={f.preview}
                            alt="preview"
                            style={{ width: 100, height: 100, objectFit: "cover", borderRadius: 8 }}
                        />
                        <button
                            type="button"
                            onClick={() => handleDelete(idx)}
                            style={{
                                position: "absolute",
                                top: -5,
                                right: -5,
                                background: "#dc3545",
                                border: "none",
                                borderRadius: "50%",
                                color: "#fff",
                                width: 20,
                                height: 20,
                                cursor: "pointer",
                            }}
                        >
                            ×
                        </button>
                        <button
                            type="button"
                            onClick={() => handleCropClick(idx)}
                            style={{
                                position: "absolute",
                                bottom: -5,
                                left: 0,
                                background: "#0d6efd",
                                border: "none",
                                color: "#fff",
                                padding: "2px 5px",
                                cursor: "pointer",
                                fontSize: 12,
                                borderRadius: 4,
                            }}
                        >
                            Crop
                        </button>
                    </div>
                ))}
            </div>

            <input
                type="file"
                className='form-control mt-3'
                ref={inputRef}
                accept={accept}
                multiple={multiple}
                onChange={handleFileChange}
            />

            {/* Cropper Modal */}
            {showCropper && cropUrl && (
                <div
                    style={{
                        position: "fixed",
                        inset: 0,
                        background: "rgba(0,0,0,0.7)",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        zIndex: 1000,
                    }}
                >
                    <div
                        style={{
                            width: 400,
                            height: 400,
                            position: "relative",
                            background: "#fff",
                            borderRadius: 8,
                            overflow: "hidden",
                        }}
                    >
                        <Cropper
                            image={cropUrl}
                            crop={crop}
                            zoom={zoom}
                            aspect={aspect}
                            onCropChange={setCrop}
                            onZoomChange={setZoom}
                            onCropComplete={(_, croppedPixels) => setCroppedAreaPixels(croppedPixels)}
                            style={{
                                containerStyle: { width: "100%", height: "100%" },
                                cropAreaStyle: { border: "2px solid #fff" },
                            }}
                        />

                        <div
                            style={{
                                position: "absolute",
                                bottom: 10,
                                right: 10,
                                display: "flex",
                                gap: 8,
                            }}
                        >
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={() => setShowCropper(false)}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                className="btn btn-primary"
                                onClick={handleCropSave}
                            >
                                Save Crop
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// ===== Utilities =====
async function getCroppedImg(imageSrc: string, pixelCrop: any) {
    return new Promise<string>((resolve, reject) => {
        const image = new Image();
        image.crossOrigin = "anonymous";
        image.src = imageSrc;
        image.onload = () => {
            const canvas = document.createElement("canvas");
            canvas.width = pixelCrop.width;
            canvas.height = pixelCrop.height;
            const ctx = canvas.getContext("2d")!;
            ctx.drawImage(
                image,
                pixelCrop.x,
                pixelCrop.y,
                pixelCrop.width,
                pixelCrop.height,
                0,
                0,
                pixelCrop.width,
                pixelCrop.height
            );
            resolve(canvas.toDataURL("image/jpeg"));
        };
        image.onerror = (err) => reject(err);
    });
}

function dataURLtoFile(dataurl: string, filename: string) {
    const arr = dataurl.split(",");
    const mime = arr[0].match(/:(.*?);/)![1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) u8arr[n] = bstr.charCodeAt(n);
    return new File([u8arr], filename, { type: mime });
}
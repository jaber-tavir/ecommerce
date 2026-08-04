import React, { useRef } from "react";

interface ImageUploadProps {
    label: string;
    multiple?: boolean;
    required?: boolean;
    files: File[];
    values: string[]; // existing image URLs
    onChange: (files: File[], values: string[]) => void;
    content?:any;
}

const ImageUpload: React.FC<ImageUploadProps> = ({
    label,
    multiple = false,
    required = false,
    files,
    values,
    onChange,
    content
}) => {
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files) return;

        const newFiles = Array.from(e.target.files);
        const updatedFiles = multiple ? [...files, ...newFiles] : newFiles;

        onChange(updatedFiles, values);
        e.target.value = ""; // reset input so user can reselect same file
    };

    const handleDeleteFile = (index: number) => {
        const updatedFiles = files.filter((_, i) => i !== index);
        onChange(updatedFiles, values);
    };

    const handleDeleteValue = (index: number) => {
        const updatedValues = values.filter((_, i) => i !== index);
        onChange(files, updatedValues);
    };

    return (
        <div className="form-group">
            <label className="form-label">{label}
                {required && <span className="text-danger">*</span>}
            </label>
            <input
                type="file"
                multiple={multiple}
                required={required}
                ref={fileInputRef}
                className="form-control"
                onChange={handleFileChange}
            />
            {content && (
                <small className="text-muted">{content}</small>
            )}
            {/* Previews */}
            <div className="d-flex flex-wrap gap-2 mt-2">
                {/* Existing images */}
                {values?.map((url, idx) => (
                    <div key={`value-${idx}`} className="position-relative">
                        <img
                            src={url.startsWith("http") ? url : `/uploads/${url}`}
                            alt="preview"
                            width={100}
                            height={100}
                            style={{ objectFit: "cover", borderRadius: "6px" }}
                        />
                        <button
                            type="button"
                            className="btn btn-sm btn-danger position-absolute translate-middle p-0 position-absolute"
                            style={{
                                width: "20px",
                                height: "20px",
                                lineHeight: "18px",
                                borderRadius: "50%",
                                top: "14px",
                                right: "-7px",
                            }}
                            onClick={() => handleDeleteValue(idx)}
                        > &times;</button>
                    </div>
                ))}

                {/* New files */}
                {files?.map((file, idx) => (
                    <div key={`file-${idx}`} className="position-relative">
                        <img
                            src={URL.createObjectURL(file)}
                            alt="preview"
                            width={150}
                            height={150}
                            style={{ objectFit: "cover", borderRadius: "6px" }}
                        />
                        <button
                            type="button"
                            className="btn btn-sm btn-danger position-absolute translate-middle p-0 position-absolute"
                            style={{
                                width: "20px",
                                height: "20px",
                                lineHeight: "18px",
                                borderRadius: "50%",
                                top: "14px",
                                right: "-7px",
                            }}
                            onClick={() => handleDeleteFile(idx)}
                        > &times;</button>

                    </div>
                ))}
            </div>
        </div>
    );
};

export default ImageUpload;

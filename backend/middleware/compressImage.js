// import sharp from "sharp";
// import fs from "fs";
// import path from "path";

// export const compressImageMiddleware = async (req, res, next) => {
//     if (!req.files || req.files.length === 0) return next();

//     try {
//         for (const file of req.files) {
//             let buffer = file.buffer;

//             // Only compress files >10MB
//             if (buffer.length > 10 * 1024 * 1024) {
//                 buffer = await sharp(buffer)
//                     .resize({ width: 1920 }) // optional resize
//                     .jpeg({ quality: 80 })   // compress to JPEG
//                     .toBuffer();
//             }

//             // Save the (compressed) file to disk
//             const filePath = path.join("uploads", file.originalname);
//             fs.writeFileSync(filePath, buffer);

//             // Update the filename for later DB usage
//             file.filename = file.originalname;
//         }
//         next();
//     } catch (err) {
//         console.error("Image compression error:", err);
//         next(err);
//     }
// };


import fs from "fs";
import path from "path";
import imagemin from "imagemin";
import mozjpeg from "imagemin-mozjpeg";
import pngquant from "imagemin-pngquant";

export const compressImageMiddleware = async (req, res, next) => {
    if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
        console.log("No files to compress");
        return next();
    }

    try {
        for (const file of req.files) {
            const filePath = path.join("uploads", file.originalname);

            // write the file first (since imagemin works on disk)
            fs.writeFileSync(filePath, file.buffer);

            // compress
            const compressedFiles = await imagemin([filePath], {
                destination: "uploads",
                plugins: [
                    mozjpeg({ quality: 80 }),
                    pngquant({ quality: [0.7, 0.8] })
                ]
            });

            // update filename for DB
            file.filename = path.basename(compressedFiles[0].destinationPath);
        }

        next();
    } catch (err) {
        console.error("Image compression error:", err);
        next(err);
    }
};





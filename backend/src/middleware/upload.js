import multer from "multer";
import path from "path";

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (!req.uploadFolder) {
      return cb(new Error("Upload folder not specified"));
    }

    cb(null, `public/uploads/${req.uploadFolder}`);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${Math.random()}${ext}`);
  },
});

export const upload = multer({ storage });

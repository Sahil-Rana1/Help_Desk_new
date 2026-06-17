import multer from "multer";

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads')               //....... can raise error
    },

    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname)
    }
})


const fileFilter = function (req, file, cb) {
    const allowed = [
        "image/jpeg",
        "image/png",
        "application/pdf",
        "text/plain"
    ]

    if (allowed.includes(file.mimetype)) {
        cb(null, true)
    } else {
        cb(new Error("Only JPG, PNG, PDF, and TXT files are allowed"));
    }

}



const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 },fileFilter })

export default upload
const uploadImages = (req, res) => {
  const files = req.files || [];
  if (!files.length) {
    return res.status(400).json({
      success: false,
      message: 'Choose at least one image'
    });
  }

  res.status(201).json({
    success: true,
    images: files.map((file) => `/uploads/${file.filename}`)
  });
};

module.exports = { uploadImages };
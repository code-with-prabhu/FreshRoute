export const uploadFile = async (req, res) => {
    // file upload logic
    // TODO: Replace with AWS S3 getSignedUrl(PutObjectCommand)
  res.status(200).json({
    success: true,
    data: {
      uploadUrl: `https://mock-s3-bucket.s3.amazonaws.com/${key}?signature=mock`,
      fileKey: key,
      publicUrl: `https://mock-s3-bucket.s3.amazonaws.com/${key}`,
    },
  });
};

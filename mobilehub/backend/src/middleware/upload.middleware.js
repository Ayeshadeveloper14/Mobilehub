// Standard multipart file-upload middleware adapter stub
export const uploadSingle = (fieldName) => {
  return (req, res, next) => {
    // If files are present in multi-part form payloads, this maps them appropriately.
    next();
  };
};

export default {
  uploadSingle
};

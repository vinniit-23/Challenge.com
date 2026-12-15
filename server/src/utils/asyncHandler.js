const asyncHandler = (requestHandler) => {
  return (req, res, next) => {
    Promise.resolve(requestHandler(req, res, next)).catch((err) => {
      console.error("Something went wrong");
      console.error("Errors: ", err);
      next(err);
    });
  };
};

export default asyncHandler;

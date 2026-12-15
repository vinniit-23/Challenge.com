import mongoose from "mongoose";

const connectDB =   () => {
  try {
     return mongoose.connect(process.env.MONGODB_URI);
  } catch (err) {
    console.error(
      "Something went wrong the database is not able to connect. ❌ ",
      err,
    );
  }
};

export default connectDB;

import dotenv from "dotenv";
dotenv.config();
import connectDB from "./src/db/db.js";
import app from "./src/app.js";

connectDB()
  .then(
    app.listen(process.env.PORT, () => {
      console.log("Data base is connected successfully ✅");
      console.log(`Server is running on port 8000 ✔️`);
      console.log(`Server is running on url ${process.env.URL}`);
    }),
  )
  .catch((err) => {
    console.error("Something went wrong during connection of database ", err);
  });

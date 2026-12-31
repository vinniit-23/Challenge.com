import cron from "node-cron";
import {
  challengeDeadlineCheckAndStatusUpdation,
  questDeadlineCheckAndStatusUpdation,
} from "../services/deadline.services.js";

const startDeadlineJobs = () => {
  cron.schedule(
    "* * * * *",
    async () => {
      try {
        console.log("Checking expired participations...");

        await challengeDeadlineCheckAndStatusUpdation();
        await questDeadlineCheckAndStatusUpdation();
      } catch (error) {
          console.log("Deadline job failed", error.message);
      }
    },
    { noOverlap: true },
  );
};

export default startDeadlineJobs;

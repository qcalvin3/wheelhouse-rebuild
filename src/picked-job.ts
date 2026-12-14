// The job picked in the form right now: the form's current choices run
// through the rules in job.ts. Shared by the email and the Sent view, so
// neither has to reach into the price line's page code
import { fields } from "./form-elements";
import { jobFor, type Job } from "./job";
import { dataBrokenAtLoad, today } from "./page-data";

export const pickedJob = (): Job | null =>
  jobFor(fields.service.value, fields.bike.value, today, dataBrokenAtLoad);

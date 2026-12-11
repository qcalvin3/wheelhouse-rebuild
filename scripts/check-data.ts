// The data check for CI, run on every push and pull request by
// .github/workflows/ci.yml. It runs the same checkData the page runs, and
// fails the job if anything is wrong, so a mistake in services.ts is caught
// when it is made instead of when a customer sees "Ask Kwame" everywhere.
import { services, settings } from "../src/data/services";
import { checkData } from "../src/data/check";
import { isoDay } from "./dates";

const problems = checkData(services, settings, isoDay(Date.now()));

if (problems.length > 0) {
  for (const problem of problems) {
    console.error(`Service data: ${problem}`);
  }
  throw new Error(`The service data has ${problems.length} problem(s)`);
}
console.log("Service data: no problems found");

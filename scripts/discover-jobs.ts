import { Store, seed } from "../src/server/db.js";
import { discoverJobs } from "../src/server/connectors.js";
const s = new Store();
seed(s);
try {
  const result = await discoverJobs(s);
  console.log(JSON.stringify(result, null, 2));
} finally {
  s.close();
}

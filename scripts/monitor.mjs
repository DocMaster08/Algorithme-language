import { monitor } from "./monitor-checks.mjs";
if (!(await monitor(fetch, process.env.EXPECTED_RACE_MODE ?? "closed")))
  process.exitCode = 1;

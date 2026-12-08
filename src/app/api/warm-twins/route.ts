import { handleSchedule } from "@vercel/schedules";

import { warmTwinPool } from "@/lib/twin/get-twin";

/**
 * Runs daily from a Vercel Schedule (see vercel.json). The twin pool takes
 * about 50 s to load cold; loading it here means visitors never wait for it.
 * A private function target: only Vercel's scheduler can invoke it.
 */
export const POST = handleSchedule(async (metadata) => {
  const started = Date.now();
  const { loaded, of } = await warmTwinPool();
  console.log(
    `[warm-twins] ${metadata.name} ${metadata.executionId}: ${loaded}/${of} pool members in ${Date.now() - started} ms`,
  );
});

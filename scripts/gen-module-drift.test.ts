import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

// Review each changed reference and update its template or document the intended
// divergence before running pnpm test scripts/gen-module-drift.test.ts --update.
// The generic scaffold omits task completion, interactive polling, and service integration tests.
const referencePaths = [
  "app/dashboard/tasks/[id]/edit/page.tsx",
  "app/dashboard/tasks/[id]/page.tsx",
  "app/dashboard/tasks/new/page.tsx",
  "app/dashboard/tasks/page.tsx",
  "modules/tasks/__tests__/task.schema.test.ts",
  "modules/tasks/__tests__/task.service.test.ts",
  "modules/tasks/actions/create-task.action.ts",
  "modules/tasks/actions/delete-task.action.ts",
  "modules/tasks/actions/update-task.action.ts",
  "modules/tasks/components/delete-task.tsx",
  "modules/tasks/components/task-detail.tsx",
  "modules/tasks/components/task-form.tsx",
  "modules/tasks/components/task-list.tsx",
  "modules/tasks/db/schema.ts",
  "modules/tasks/index.ts",
  "modules/tasks/schemas/task-id.schema.ts",
  "modules/tasks/schemas/task.schema.ts",
  "modules/tasks/schemas/update-task.schema.ts",
  "modules/tasks/server.ts",
  "modules/tasks/services/task.service.ts",
];

it("should flag changes when the task patterns used by the templates drift", () => {
  const fingerprints = Object.fromEntries(
    referencePaths.map((path) => {
      const source = readFileSync(path, "utf8").replaceAll("\r\n", "\n");
      const hash = createHash("sha256").update(source).digest("hex");
      return [path, hash];
    }),
  );
  expect(fingerprints).toMatchInlineSnapshot(`
    {
      "app/dashboard/tasks/[id]/edit/page.tsx": "0f1863b1a69984eeb0269fdc8f6c71523fbd2d5b971256e16a2a2df949a9a895",
      "app/dashboard/tasks/[id]/page.tsx": "3321c3c0e67da36a81453a89ca8f54ca2c586763af2e1edd5f4251187b2daf6b",
      "app/dashboard/tasks/new/page.tsx": "36b0651eb87ca5a642d8e1f5dbf646b4e92a7d4a62531e7c82323862ffab0020",
      "app/dashboard/tasks/page.tsx": "dd36cb87bc4ef43cdc3cba249869e0a7c2ad511eb360cc821e990301777d049c",
      "modules/tasks/__tests__/task.schema.test.ts": "375e8d2cceae274ab193009dcf3b51385c62fc8e67aca7b5284981ce7aaaec01",
      "modules/tasks/__tests__/task.service.test.ts": "10b2861a2e6c9800df81887a928979326d18ad1a85d42560ab01b892f05db90d",
      "modules/tasks/actions/create-task.action.ts": "e572eca1006c776233507f3efd7929740a3579fdcec3ead8a221471aed7bd2b6",
      "modules/tasks/actions/delete-task.action.ts": "13b0a5cdbe39a43ae51d3740c852bb8028160c3de5e008aec66cf7b13db3c7cd",
      "modules/tasks/actions/update-task.action.ts": "ced6e678c0ddd6ecf78627b62acd4a8d94cd06907776a35de56408fa48d24f71",
      "modules/tasks/components/delete-task.tsx": "140715229d68a96ad626182624499dbb781bc536e0198aaf8d38bb76fd778928",
      "modules/tasks/components/task-detail.tsx": "4f7d5c7983b08dc255f293b45f5f83c83041f9db9a532150eda5e94f5b4e5bd0",
      "modules/tasks/components/task-form.tsx": "e69a7703c6fc9c1407a81024211696eb8dffe7de4ce61a93eedd5a4679f0973f",
      "modules/tasks/components/task-list.tsx": "6aec6676f55ad180eae2f0756324d7a1def5f24e14b425f2fcf8a6f5c3e66781",
      "modules/tasks/db/schema.ts": "9276ee35acb449b8cc9db2863df4bad8ef758ff54a009f653960ca329a07cf85",
      "modules/tasks/index.ts": "7afe4c365ababd5dead11dbd9649a339c33c495631908443fb54722a0607420a",
      "modules/tasks/schemas/task-id.schema.ts": "1a950f5e9c6f8b8131086abdf9be4ae37b3072ee77c472c6afc40b3e3baaa9e2",
      "modules/tasks/schemas/task.schema.ts": "62481580e33c02540d646d48b865f99a17ff581112339372e500010105292408",
      "modules/tasks/schemas/update-task.schema.ts": "9c48d4e245cabfc634a3e29c71c06ce2d0ecc12697fd7a5bcdc44cdf623dabde",
      "modules/tasks/server.ts": "5fb3b7a3803594f163c63acdb1b9f6e136cafc93d76f7db7a2a359fcb69523c7",
      "modules/tasks/services/task.service.ts": "61de4eff83aa96ab73839c812c55e5d557900502ab5b0ff1624f104685224b88",
    }
  `);
});

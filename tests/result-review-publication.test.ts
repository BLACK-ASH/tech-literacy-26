import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

function source(rel: string) {
  return readFileSync(new URL(rel, import.meta.url), "utf8");
}

const actions = source("../app/admin/actions.ts");

function publishActionSource() {
  const start = actions.indexOf("export async function setResultPublishAction");
  if (start < 0) return "";
  const next = actions.indexOf("export async function", start + 1);
  return next < 0 ? actions.slice(start) : actions.slice(start, next);
}

type PublicationDeps = {
  prisma: {
    result: {
      findUnique: (args: { where: { id: string } }) => Promise<{ id: string } | null>;
      update: (args: { where: { id: string }; data: Record<string, unknown> }) => Promise<unknown>;
    };
  };
  adminId: string;
  auditLog: (...args: unknown[]) => Promise<void>;
  revalidatePath: (path: string) => void;
  id: string;
  publish: boolean;
};

type PublicationModule = { setResultPublication: (deps: PublicationDeps) => Promise<void> };

async function loadPublicationHelper(): Promise<PublicationModule> {
  const loaded = await import("../lib/result-publication").catch(() => null);
  assert.ok(loaded, "result publication helper must exist");
  return loaded as PublicationModule;
}

function fixture(options: { id?: string; exists?: boolean } = {}) {
  const calls = {
    find: [] as Array<{ where: { id: string } }>,
    update: [] as Array<{ where: { id: string }; data: Record<string, unknown> }>,
    audit: [] as unknown[][],
    revalidate: [] as string[],
  };
  const resultId = options.id ?? "result-1";
  const deps: PublicationDeps = {
    prisma: {
      result: {
        findUnique: async (args) => {
          calls.find.push(args);
          return options.exists === false ? null : { id: resultId };
        },
        update: async (args) => {
          calls.update.push(args);
          return { id: resultId, ...args.data };
        },
      },
    },
    adminId: "admin-1",
    auditLog: async (...args) => { calls.audit.push(args); },
    revalidatePath: (path) => { calls.revalidate.push(path); },
    id: resultId,
    publish: true,
  };
  return { deps, calls, resultId };
}

test("one-result publish action is exported and rejects invalid ids", async () => {
  const action = publishActionSource();
  assert.ok(action, "setResultPublishAction must be exported");
  assert.match(action, /str\(formData, "id"\)/);
  assert.match(action, /setResultPublication\(/);
  assert.doesNotMatch(action, /updateMany/, "one-result publish must not use updateMany");

  const helper = await loadPublicationHelper();
  const missing = fixture({ id: "" });
  await assert.rejects(() => helper.setResultPublication(missing.deps), /id required/);
  assert.equal(missing.calls.find.length, 0);
  assert.equal(missing.calls.update.length, 0);

  const unknown = fixture({ exists: false });
  await assert.rejects(() => helper.setResultPublication(unknown.deps), /Result not found/);
  assert.equal(unknown.calls.find.length, 1);
  assert.equal(unknown.calls.update.length, 0);
  assert.equal(unknown.calls.audit.length, 0);
  assert.equal(unknown.calls.revalidate.length, 0);
});

test("publishing one result updates only that row and audits the change", async () => {
  const helper = await loadPublicationHelper();
  const f = fixture();

  await helper.setResultPublication(f.deps);

  assert.equal(f.calls.update.length, 1);
  assert.deepEqual(f.calls.update[0].where, { id: f.resultId });
  assert.equal(f.calls.update[0].data.status, "published");
  assert.equal(f.calls.update[0].data.reviewedBy, "admin-1");
  assert.ok(f.calls.update[0].data.reviewedAt instanceof Date);
  assert.ok(f.calls.update[0].data.publishedAt instanceof Date);
  assert.deepEqual(f.calls.audit[0], ["admin-1", "result.publish", "Result", f.resultId, { published: true }]);
  assert.deepEqual(f.calls.revalidate, ["/admin/results"]);
});

test("unpublishing one result clears publication metadata without touching other rows", async () => {
  const helper = await loadPublicationHelper();
  const f = fixture();
  f.deps.publish = false;

  await helper.setResultPublication(f.deps);

  assert.equal(f.calls.update.length, 1);
  assert.deepEqual(f.calls.update[0].where, { id: f.resultId });
  assert.equal(f.calls.update[0].data.status, "reviewed");
  assert.equal(f.calls.update[0].data.publishedAt, null);
  assert.ok(f.calls.update[0].data.reviewedAt instanceof Date);
  assert.deepEqual(f.calls.audit[0], ["admin-1", "result.unpublish", "Result", f.resultId, { published: false }]);
  assert.deepEqual(f.calls.revalidate, ["/admin/results"]);
});

const resultsList = source("../app/admin/results/page.tsx");

function detailsSource() {
  try {
    return source("../app/admin/results/[id]/page.tsx");
  } catch {
    return "";
  }
}

test("final results list links each result to its details page", () => {
  const finalSection = resultsList.slice(resultsList.indexOf("Final results"));
  assert.match(
    finalSection,
    /href=\{`\/admin\/results\/\$\{result\.id\}`\}/,
    "each final result row must open its own details page",
  );
});

test("result details route requires admin and redirects unknown ids", () => {
  const details = detailsSource();
  assert.ok(details, "result details page must exist");
  assert.match(details, /await requireAdmin\(\)/);
  assert.match(details, /if \(!admin\) redirect\("\/dashboard"\)/);
  assert.match(details, /params: Promise<\{ id: string \}>/);
  assert.match(details, /const \{ id \} = await params/);
  assert.match(details, /prisma\.result\.findUnique\(/);
  assert.match(details, /participant: \{ include: \{ player: true \} \}/);
  assert.match(details, /session: \{ include: \{ event: true \} \}/);
  assert.match(details, /if \(!result\) redirect\("\/admin\/results"\)/);
});

test("result details view renders all review fields and publication state", () => {
  const details = detailsSource();
  const markers: Array<[RegExp, string]> = [
    [/\{result\.participant\.player\.playerName\}/, "player"],
    [/\{result\.session\.event\.name\}/, "event"],
    [/\{result\.sessionId\}/, "session"],
    [/\{result\.totalScore\}/, "score"],
    [/\{result\.rank \?\? "-"\}/, "rank"],
    [/\{result\.timeTakenMs\} ms/, "time"],
    [/\{result\.status\}/, "status"],
    [/\{result\.remarks \|\| "—"\}/, "remarks"],
    [
      /resultStateLabel\(\{ final: true, status: result\.status, publishedAt: result\.publishedAt \}\)/,
      "publication state",
    ],
  ];
  for (const [pattern, label] of markers) {
    assert.match(details, pattern, `details view must render ${label}`);
  }
});

test("result details page posts save, publish/unpublish, and recompute actions", () => {
  const details = detailsSource();
  assert.match(details, /action=\{updateResultAction\}/, "save form uses the existing result update action");
  assert.match(details, /name="id" value=\{result\.id\}/);
  assert.match(details, /name="totalScore"/);
  assert.match(details, /name="status"/);
  assert.match(details, /name="remarks"/);
  assert.match(details, /action=\{setResultPublishAction\}/, "publish form uses the one-result action");
  assert.match(
    details,
    /name="publish"[\s\S]*?value=\{result\.status === "published" && result\.publishedAt \? "" : "on"\}/,
    "publish flag flips only for an actually published result",
  );
  assert.match(details, /action=\{recomputeResultsAction\}/, "recompute form uses the existing session action");
  assert.match(details, /name="sessionId" value=\{result\.sessionId\}/);
  assert.doesNotMatch(details, /updateMany|publishSessionResultsAction/, "details page must not add bulk controls");
});

const JUDGE0_URL = process.env.JUDGE0_URL || "http://localhost:2358";
const TIMEOUT_MS = Number(process.env.JUDGE0_TIMEOUT_MS) || 30000;

export const LANGUAGE_IDS: Record<string, number> = {
  javascript: 63,
  js: 63,
  python: 71,
  py: 71,
  cpp: 54,
  "c++": 54,
  java: 62,
};

export function languageId(language: string) {
  return LANGUAGE_IDS[language.toLowerCase()] ?? 63;
}

export function truncateOutput(value: string | null | undefined, max = 4096) {
  return (value || "").slice(0, max);
}

export type ExecutionResult = {
  passed: boolean;
  stdout: string;
  stderr: string;
  compileOutput: string;
  status: string;
  time: string | null;
  memory: number | null;
};

export async function executeCode(params: {
  sourceCode: string;
  language: string;
  stdin: string;
}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(`${JUDGE0_URL}/submissions?base64_encoded=false&wait=true`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        source_code: params.sourceCode,
        language_id: languageId(params.language),
        stdin: params.stdin,
        cpu_time_limit: 5,
        wall_time_limit: 10,
        memory_limit: 256000,
        stack_limit: 64000,
        max_processes_and_or_threads: 64,
      }),
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`Judge0 returned ${response.status}`);
    }
    const data = (await response.json()) as {
      stdout?: string | null;
      stderr?: string | null;
      compile_output?: string | null;
      status?: { id?: number; description?: string };
      time?: string | null;
      memory?: number | null;
    };
    return {
      passed: data.status?.id === 3,
      stdout: truncateOutput(data.stdout),
      stderr: truncateOutput(data.stderr),
      compileOutput: truncateOutput(data.compile_output),
      status: data.status?.description || "Unknown",
      time: data.time || null,
      memory: data.memory ?? null,
    } satisfies ExecutionResult;
  } finally {
    clearTimeout(timeout);
  }
}
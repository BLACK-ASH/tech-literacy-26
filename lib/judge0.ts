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
        memory_limit: 128000,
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
      stdout: data.stdout || "",
      stderr: data.stderr || "",
      compileOutput: data.compile_output || "",
      status: data.status?.description || "Unknown",
      time: data.time || null,
      memory: data.memory ?? null,
    } satisfies ExecutionResult;
  } finally {
    clearTimeout(timeout);
  }
}
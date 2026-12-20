import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
const origin = "http://127.0.0.1:8000";
let starting: Promise<void> | undefined;
async function ensureServer() {
  const alive = () =>
    fetch(origin + "/ping", { cache: "no-store" })
      .then((r) => r.ok)
      .catch(() => false);
  if (await alive()) return;
  const child = spawn(
    "python3",
    ["-m", "uvicorn", "backend.main:app", "--port", "8000"],
    {
      env: {
        ...process.env,
        PYTHONPATH: ".python",
        DRIZZLE_URL: `http://127.0.0.1:${process.env.PORT || 3000}/api/internal`,
      },
      stdio: "inherit",
    },
  );
  process.once("exit", () => child.kill());
  for (let i = 0; i < 80; i++) {
    await sleep(100);
    if (await alive()) return;
  }
  throw Error("FastAPI не запустился");
}
async function proxy(req: Request) {
  const { pathname, search } = new URL(req.url);
  try {
    starting ??= ensureServer().finally(() => {
      starting = undefined;
    });
    await starting;
    const res = await fetch(origin + pathname + search, {
      method: req.method,
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        authorization: req.headers.get("authorization") || "",
      },
      body: req.method === "POST" ? await req.text() : undefined,
    });
    return new Response(res.body, {
      status: res.status,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return Response.json(
      { detail: "Сервис временно недоступен" },
      { status: 503 },
    );
  }
}
export { proxy as GET, proxy as POST, proxy as DELETE };

// Reads GITHUB_DISPATCH_TOKEN from env. Dispatches ci.yml on main. Prints only status.
const token = (process.env.GITHUB_DISPATCH_TOKEN || "").trim().replace(/\r/g, "");
if (!token) {
  console.error("GITHUB_DISPATCH_TOKEN is not set");
  process.exit(2);
}
const repo = "hungryfriend/koko-traveling";
const url = `https://api.github.com/repos/${repo}/actions/workflows/ci.yml/dispatches`;
const r = await fetch(url, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ ref: "main" }),
});
console.log("Dispatch status:", r.status);
if (r.status !== 204) {
  console.log(await r.text());
  process.exit(1);
}

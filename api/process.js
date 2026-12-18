const labels = {
  name: "Full name",
  dob: "Date of birth",
  gender: "Gender",
  usn: "USN",
  course: "Course",
  semester: "Semester",
  email: "Email",
  mobile: "Mobile number",
  address: "Address",
};

const escapeHtml = (value) => String(value)
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;")
  .replace(/'/g, "&#039;");

function render(data, errors) {
  const details = Object.entries(labels).map(([key, label]) =>
    `<div><strong>${label}</strong><p>${escapeHtml(data[key] || "")}</p></div>`,
  ).join("");
  const body = errors.length
    ? `<h1>Check your details</h1><p>Use your browser's Back button to correct: ${escapeHtml([...new Set(errors)].join(", "))}</p>`
    : `<h1>Registration summary</h1><p>Your details have not been saved.</p><section>${details}</section>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Registration review</title><link rel="stylesheet" href="/style.css"></head><body><main class="summary-card"><header>CAMPUS DESK</header>${body}<footer><a href="/">Start again</a>${errors.length ? "" : '<button onclick="window.print()">Print or save PDF</button>'}</footer></main></body></html>`;
}

module.exports = (req, res) => {
  if (req.method !== "POST") {
    res.writeHead(302, { Location: "/" });
    return res.end();
  }
  const raw = typeof req.body === "string" ? Object.fromEntries(new URLSearchParams(req.body)) : (req.body || {});
  const data = Object.fromEntries(Object.keys(labels).map((key) => [key, String(raw[key] || "").trim()]));
  data.usn = data.usn.toUpperCase();
  const errors = [];
  for (const [key, label] of Object.entries(labels)) if (!data[key] || data[key].length > 1200) errors.push(label);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.push("Email");
  if (!/^\d{10}$/.test(data.mobile)) errors.push("Mobile number");
  if (!/^[1-8]$/.test(data.semester)) errors.push("Semester");
  if (!new Set(["CSE", "AIML", "ECE", "ISE"]).has(data.course)) errors.push("Course");
  if (!new Set(["Male", "Female", "Other", "Prefer not to say"]).has(data.gender)) errors.push("Gender");
  const date = new Date(`${data.dob}T00:00:00`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.dob) || Number.isNaN(date.valueOf()) || data.dob > new Date().toISOString().slice(0, 10)) errors.push("Date of birth");
  res.statusCode = errors.length ? 422 : 200;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(render(data, errors));
};

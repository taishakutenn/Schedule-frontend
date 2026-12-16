// FastAPI сообщает путь к полю в loc, например ["body", "capacity"].
export function getValidationErrors(data) {
  const fieldErrors = {};
  const commonErrors = [];

  if (!Array.isArray(data?.detail)) return { fieldErrors, commonErrors };

  for (const issue of data.detail) {
    if (typeof issue?.msg !== "string") continue;
    const loc = issue.loc;
    const field = Array.isArray(loc) && loc[0] === "body" && typeof loc[1] === "string" ? loc[1] : null;
    if (field) {
      fieldErrors[field] = fieldErrors[field] ? `${fieldErrors[field]}; ${issue.msg}` : issue.msg;
    } else {
      commonErrors.push(issue.msg);
    }
  }

  return { fieldErrors, commonErrors };
}

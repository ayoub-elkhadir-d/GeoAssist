function validateInterventionCreate(request, response, next) {
  const { title, description, siteId } = request.body || {};

  if (typeof title !== "string" || !title.trim()) {
    return response.status(400).json({ success: false, error: "Title is required." });
  }
  if (typeof description !== "string" || !description.trim()) {
    return response.status(400).json({ success: false, error: "Description is required." });
  }
  if (!/^([0-9a-fA-F]{24})$/.test(siteId || "")) {
    return response.status(400).json({ success: false, error: "A valid site ID is required." });
  }

  return next();
}

module.exports = { validateInterventionCreate };
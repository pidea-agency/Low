// Build @workspace/api-server before packaging the function.
module.exports = require("../artifacts/api-server/dist/vercel-handler.cjs").default;

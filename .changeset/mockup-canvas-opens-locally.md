---
'@greenharness/greenrack-cli': patch
---

The greenrack-mockup skill no longer tells an agent to publish the review canvas as a claude.ai Artifact. The agent opens `docs/mockups/<screen>/canvas.html` from disk before asking for a pick, and publishes a hosted page only when the person asks for one. The pick is recorded as `docs/mockups/<screen>/canvas.html · direction <X>`. `mockup canvas` output, the `greenrack_mockup_canvas` MCP description and the README say the same.

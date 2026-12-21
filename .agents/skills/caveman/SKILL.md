---
name: caveman
description: Use the Caveman MCP tools to compress verbose text or tool output, recover omitted details, or encode tabular JSON as TOON. Use when the user asks for Caveman or needs to retain access to a large result while reducing its context footprint.
---

# Caveman

1. Filter and limit output at its source when the task needs only a small slice. When a large payload is still needed, discover the `mcp__caveman__` tools. If the tools are unavailable, tell the user when they explicitly asked for Caveman and continue with targeted reads where possible.
2. Call `caveman_compress` on the large payload. When the tool runner supports it, pass the result directly between tools and print only the compact output and its recovery handle. Keep the handle available for follow-up reads. If compression returns the input unchanged, use targeted queries or reads to limit what enters context.
3. Use `caveman_retrieve` with the returned handle and a broad query when checking omitted details. Omit the query when exact wording, completeness, or record order matters. Treat a non-adjacent marker as a gap in the source.
4. Use `caveman_toon_encode` for uniform JSON records when lossless compaction is needed. Use `caveman_toon_decode` to recover JSON. If asked for savings, report `caveman_stats` as an estimate for the current server process.

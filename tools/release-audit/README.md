# ABSENT release asset audit (dev-only)

Install pinned dependencies from package-lock.json into this directory (or an isolated temp directory), using npm ci --ignore-scripts --no-audit --no-fund.
Run node audit.cjs ../../ report.json. With isolated modules set ABSENT_AUDIT_DEPS to the directory containing node_modules.
image-size reads actual PNG headers; Ajv validates the manifest and rejects negative fixtures; Semver parses the actual menu version and requires a correctly matching cache tag and a newer release than baseline. Actual report lists cached icon and particle assets' sizes, dimensions and SHA256, and vendored script sizes. No runtime dependency or network use; update the baseline on released major migrations. Pinned package and dependency notices are in licenses/.

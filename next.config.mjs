import path from 'node:path';
export default { outputFileTracingRoot: path.resolve('.'), distDir: process.env.BUILD_DIR || '.next' };

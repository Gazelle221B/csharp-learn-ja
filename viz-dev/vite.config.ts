import { readCourseExamples } from '../src/lib/course-examples.mjs';
import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  root: fileURLToPath(new URL('./', import.meta.url)),
  define: { __COURSE_EXAMPLES__: JSON.stringify(readCourseExamples('course/week9/snack-budget.mdx')) },
  server: { host: '127.0.0.1', port: 4173 },
});

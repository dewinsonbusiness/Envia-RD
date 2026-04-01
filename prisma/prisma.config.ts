import path from 'node:path';
import { defineConfig } from 'prisma/config';

const connectionString =
  process.env.DATABASE_URL ??
  'postgresql://postgres:postgres@localhost:5432/envia_rd';

export default defineConfig({
  schema: path.join(__dirname, 'schema.prisma'),
  datasource: {
    url: connectionString,
  },
});

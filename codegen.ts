import type { CodegenConfig } from '@graphql-codegen/cli';

// The schema is schema/schema.graphql, a copy of the backend's client schema (`pnpm schema`
// copies it from ../webshop-backend). Each app keeps its operations in src/**/*.gql and gets its
// own typed documents in src/gql-types/graphql.ts.
const SCHEMA_FILE = 'schema/schema.graphql';
const APPS = ['shop', 'admin'];

const config: CodegenConfig = {
  schema: SCHEMA_FILE,
  ignoreNoDocuments: true,
  generates: Object.fromEntries(
    APPS.map((app) => [
      `apps/${app}/src/gql-types/graphql.ts`,
      {
        documents: [`apps/${app}/src/**/*.gql`],
        plugins: ['typescript-operations', 'typed-document-node'],
      },
    ]),
  ),
  config: {
    useTypeImports: true,
    scalars: {
      // Apollo passes scalars through as raw JSON, so dates arrive as ISO strings.
      DateTime: 'string',
    },
  },
};

export default config;

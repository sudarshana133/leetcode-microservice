export interface TestCase {
  id: string;
  input: unknown;
  expected: unknown;
  isHidden: boolean;
  problemId: string;
  createdAt: string;
  updatedAt: string;
}
export interface Problem {
  id: string;
  title: string;
  slug: string;
  description: string;
  difficulty: string;
  examples: unknown;
  constraints: unknown;
  starterCodes: {
    PYTHON: string;
    JAVASCRIPT: string;
  };
  createdAt: string;
  updatedAt: string;
  functionName: string;
  tags: string[];
  testCases: TestCase[];
}

export interface TestCase {
  id: string;
  input: any;
  expected: any;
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
  examples: any;
  constraints: any;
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

export interface Problem {
  id: string;
  title: string;
  slug: string;
  description: string;
  difficulty: string;
  examples: any;
  constraints: any;
  starterCodes: any;
  createdAt: string;
  updatedAt: string;
  functionName: string;
  tags: string[];
}

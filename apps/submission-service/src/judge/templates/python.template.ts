export function generatePythonWrapper(
  userCode: string,
  functionName: string,
  input: unknown,
) {
  return `
import json

${userCode}

inputs = json.loads('${JSON.stringify(input)}')

sol = Solution()

result = sol.${functionName}(*inputs)

print(json.dumps(result))
`;
}

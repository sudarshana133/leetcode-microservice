export function generateJavascriptWrapper(
  userCode: string,
  functionName: string,
  input: unknown,
) {
  return `
${userCode}

const inputs = ${JSON.stringify(input)};

const result = ${functionName}(...inputs);

console.log(JSON.stringify(result));
`;
}

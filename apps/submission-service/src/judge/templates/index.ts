import { Language } from 'apps/submission-service/generated/prisma';
import { generateJavascriptWrapper } from './javascript.template';
import { generatePythonWrapper } from './python.template';

export function generateWrapper(
  language: Language,
  code: string,
  functionName: string,
  input: unknown,
) {
  switch (language) {
    case Language.PYTHON:
      return generatePythonWrapper(code, functionName, input);
    case Language.JAVASCRIPT:
      return generateJavascriptWrapper(code, functionName, input);
    default:
      throw new Error('Unknown language');
  }
}

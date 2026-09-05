export const AUTH_PATTERNS = {
  AUTH_LOGIN: 'auth.login',
  AUTH_REGISTER: 'auth.register',
  AUTH_REFRESH: 'auth.refresh',
  AUTH_LOGOUT: 'auth.logout',
  AUTH_LOGOUT_ALL: 'auth.logout-all',
  AUTH_HEALTH_LIVE: 'auth.live',
  AUTH_HEALTH_READY: 'auth.ready',
} as const;

export const PROBLEMS_PATTERNS = {
  CREATE_PROBLEM: 'problems.create',
  GET_PROBLEMS: 'problems.get',
  UPDATE_PROBLEM: 'problems.update',
  DELETE_PROBLEM: 'problems.delete',
  GET_PROBLEM: 'problems.get-by-slug',
  GET_PROBLEM_BY_ID: 'problems.get-problem-by-id',
  GET_PROBLEM_BY_IDS: 'problems.get-problem-by-ids',
  CREATE_TESTCASE: 'problems.create-testcase',
  GET_TESTCASES: 'problems.get-testcases',
  BULK_CREATE_TESTCASES: 'problems.bulk-create-testcases',
  UPDATE_TESTCASE: 'problems.update-testcase',
  DELETE_TESTCASE: 'problems.delete-testcase',
  PROBLEM_HEALTH_LIVE: 'problems.live',
  PROBLEM_HEALTH_READY: 'problems.ready',
} as const;

export const TAGS_PATTERNS = {
  GET_TAGS: 'tags.get',
  CREATE_TAG: 'tags.create',
  GET_TAG: 'tags.get-by-slug',
  DELETE_TAG: 'tags.delete',
} as const;

export const SUBMISSIONS_PATTERNS = {
  GET_MY_SUBMISSIONS: 'submissions.get-my-submissions',
  GET_SUBMISSION: 'submissions.get-submission',
  SUBMIT: 'submissions.submit',
  SUBMISSION_HEALTH_LIVE: 'submissions.live',
  SUBMISSION_HEALTH_READY: 'submissions.ready',
} as const;

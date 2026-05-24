const API = '/api';

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    const detail = err.detail;
    const message = typeof detail === 'string' ? detail : Array.isArray(detail) ? detail[0]?.msg : 'Request failed';
    throw new ApiError(res.status, message || 'Request failed');
  }
  return res.json();
}

export const api = {
  register: (data: { email: string; name: string; password: string }) =>
    request<User>('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (data: { email: string; password: string }) =>
    request<User>('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  logout: () => request<{ ok: boolean }>('/auth/logout', { method: 'POST' }),
  me: () => request<User>('/auth/me'),
  courses: () => request<CourseListItem[]>('/courses'),
  course: (slug: string) => request<CourseDetail>(`/courses/${slug}`),
  lesson: (id: number) => request<LessonNavigation>(`/lessons/${id}`),
  completeLesson: (id: number) => request<{ ok: boolean }>(`/lessons/${id}/complete`, { method: 'POST' }),
  submitExercise: (id: number, content: string) =>
    request<{ ok: boolean }>(`/lessons/${id}/exercise`, { method: 'POST', body: JSON.stringify({ content }) }),
  submitTest: (testId: number, answers: Record<number, number>) =>
    request<TestResult>(`/lessons/tests/${testId}/submit`, { method: 'POST', body: JSON.stringify({ answers }) }),
  progress: (slug: string) => request<Progress>(`/progress/${slug}`),
  diary: () => request<DiaryEntry[]>('/diary'),
  createDiary: (data: { title: string; content: string }) =>
    request<DiaryEntry>('/diary', { method: 'POST', body: JSON.stringify(data) }),
  forumTopics: () => request<ForumTopic[]>('/forum/topics'),
  forumTopic: (id: number) => request<ForumTopic>(`/forum/topics/${id}`),
  createTopic: (data: { title: string; content: string; course_id?: number }) =>
    request<ForumTopic>('/forum/topics', { method: 'POST', body: JSON.stringify(data) }),
  createPost: (topicId: number, content: string) =>
    request<ForumPost>(`/forum/topics/${topicId}/posts`, { method: 'POST', body: JSON.stringify({ content }) }),
  certificate: (slug: string) => request<Certificate>(`/certificates/${slug}`),
  contact: (data: { name: string; email: string; message: string }) =>
    request<{ ok: boolean; message: string }>('/contact', { method: 'POST', body: JSON.stringify(data) }),
};

export interface User {
  id: number;
  email: string;
  name: string;
  created_at: string;
}

export interface CourseListItem {
  id: number;
  slug: string;
  title: string;
  description: string;
  duration: string;
  audience: string;
}

export interface LessonBrief {
  id: number;
  title: string;
  lesson_type: string;
  order_index: number;
  duration_minutes: number;
  completed: boolean;
}

export interface ModuleOut {
  id: number;
  title: string;
  order_index: number;
  lessons: LessonBrief[];
}

export interface CourseDetail {
  id: number;
  slug: string;
  title: string;
  description: string;
  duration: string;
  format: string;
  audience: string;
  goal: string;
  modules: ModuleOut[];
}

export interface TestAnswer {
  id: number;
  text: string;
}

export interface TestQuestion {
  id: number;
  question: string;
  order_index: number;
  answers: TestAnswer[];
}

export interface Test {
  id: number;
  title: string;
  questions: TestQuestion[];
}

export interface LessonDetail {
  id: number;
  module_id: number;
  title: string;
  lesson_type: string;
  order_index: number;
  body: string;
  embed_url: string | null;
  duration_minutes: number;
  test: Test | null;
  completed: boolean;
  submission: string | null;
}

export interface LessonNavItem {
  id: number;
  title: string;
  lesson_type: string;
  module_title: string;
  module_order: number;
  order_index: number;
}

export interface LessonNavigation {
  current: LessonDetail;
  previous_id: number | null;
  next_id: number | null;
  all_lessons: LessonNavItem[];
  progress_percent: number;
}

export interface TestResult {
  score: number;
  max_score: number;
  percent: number;
  message: string;
}

export interface Progress {
  course_slug: string;
  completed_lessons: number[];
  total_lessons: number;
  progress_percent: number;
  test_results: { test_id: number; score: number; max_score: number; percent: number; submitted_at: string }[];
  modules_completed: number;
  total_modules: number;
}

export interface DiaryEntry {
  id: number;
  title: string;
  content: string;
  created_at: string;
}

export interface ForumPost {
  id: number;
  content: string;
  created_at: string;
  author_name: string;
}

export interface ForumTopic {
  id: number;
  title: string;
  created_at: string;
  author_name: string;
  posts_count: number;
  posts?: ForumPost[];
}

export interface Certificate {
  certificate_number: string;
  issued_at: string;
  course_title: string;
  user_name: string;
}

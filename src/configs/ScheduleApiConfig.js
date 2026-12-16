const DEFAULT_PAGE_INDEX = Number(import.meta.env.DEFAULT_PAGE_INDEX) || 1;
const DEFAULT_PAGE_SIZE = Number(import.meta.env.DEFAULT_PAGE_SIZE) || 20;

// Общие настройки API приложения
export const ScheduleApiConfig = {
  apiUri: import.meta.env.API_URI || "http://127.0.0.1:8000",
  defaultPageIndex: DEFAULT_PAGE_INDEX,
  defaultPageSize: DEFAULT_PAGE_SIZE,
  defaultPagination: {
    page: DEFAULT_PAGE_INDEX,
    limit: DEFAULT_PAGE_SIZE,
  },
};

export default ScheduleApiConfig;

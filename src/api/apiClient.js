import axios from "axios";
import { getValidationErrors } from "./validationErrors.js";
import { ScheduleApiConfig } from "../configs/ScheduleApiConfig";

// Функция для извлечения ошибки из ответа axios
const getServerErrorMessage = (data) => {
  const detail = data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) return detail.map((item) => item.msg).join("; ");
  return data?.error?.message ?? null;
};

// Функция для нормализации ошибки
const normalizeApiError = (error) => {
  if (error.response) {
    const message = getServerErrorMessage(error.response.data) || `Ошибка сервера (${error.response.status})`;
    const normalized = new Error(message);
    normalized.status = error.response.status;
    normalized.data = error.response.data;
    const { fieldErrors, commonErrors } = getValidationErrors(error.response.data);
    normalized.fieldErrors = fieldErrors;
    normalized.commonErrors = commonErrors;
    return normalized;
  }

  if (error.request) {
    return new Error("Не удалось связаться с сервером. Проверьте подключение");
  }

  return new Error(error.message || "Неизвестная ошибка при запросе");
};

// Общий HTTP-клиент приложения
const apiClient = axios.create({
  baseURL: ScheduleApiConfig.apiUri,
  timeout: 10000,
});

// Из успешного ответа возвращаем сразу тело, ошибку превращаем в нормализованный Error
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => Promise.reject(normalizeApiError(error)),
);

export default apiClient;

import apiClient from "./apiClient";
import { ScheduleApiConfig } from "../configs/ScheduleApiConfig";
import { getTableConfig } from "../configs/handbooksConfig";

// baseUrl домена знает только этот модуль — компоненты работают с именем хендбука
const getBaseUrl = (handbookName) => getTableConfig(handbookName).baseUrl;

/**
 * API хендбуков. Все функции принимают системное имя хендбука (cabinets, teachers, ...)
 * и возвращают уже распакованное тело ответа. Ошибки нормализуются в apiClient.
 */
export const handbooksApi = {
  /**
   * Список записей хендбука с пагинацией и фильтрами
   * @param {string} handbookName
   * @param {Object} [params] - Фильтры (buildingNumber, specialtyCode, planId) и/или page, limit
   */
  getAll: (handbookName, params = {}) =>
    apiClient.get(getBaseUrl(handbookName), {
      params: { ...ScheduleApiConfig.defaultPagination, ...params },
    }),

  /** Одна запись по идентификатору */
  getOne: (handbookName, id) => apiClient.get(`${getBaseUrl(handbookName)}/${id}`),

  /** Создание записи. data — поля из конфига хендбука */
  create: (handbookName, data) => apiClient.post(getBaseUrl(handbookName), data),

  /** Обновление записи. data — новые значения полей */
  update: (handbookName, id, data) => apiClient.put(`${getBaseUrl(handbookName)}/${id}`, data),

  /** Удаление записи */
  delete: (handbookName, id) => apiClient.delete(`${getBaseUrl(handbookName)}/${id}`),
};

export default handbooksApi;

/**
 * Валидация формы записи хендбука.
 *
 * Фронтенд проверяет только заполненность обязательных полей (флаг isRequired
 * из конфига хендбука) и приводит значения формы к виду, который ждёт бэкенд.
 * Содержательные правила (диапазоны, длины, формат email и т.п.) проверяет
 * бэкенд - его ошибки валидации раскладываются по полям формы как есть.
 */

// Пустое ли значение поля
const isEmptyValue = (value) => value === "" || value === null || value === undefined;

// Пустое ли поле формы (булево поле пустым не бывает: false - тоже значение)
const isFieldEmpty = (field, value) => field.type !== "boolean" && isEmptyValue(value);

/**
 * Заполнены ли все обязательные поля формы
 *
 * @param {Record<string, Object>} fields - Поля из конфига хендбука
 * @param {Object} values - Текущие значения формы
 * @returns {boolean}
 */
export const isFormFilled = (fields, values) =>
  Object.entries(fields).every(
    ([fieldName, field]) => !field.isRequired || !isFieldEmpty(field, values[fieldName]),
  );

/**
 * Ошибки незаполненных обязательных полей
 *
 * @param {Record<string, Object>} fields - Поля из конфига хендбука
 * @param {Object} values - Текущие значения формы
 * @returns {Object} { имяПоля: сообщение } - только поля с ошибками
 */
export const getRequiredErrors = (fields, values) =>
  Object.fromEntries(
    Object.entries(fields)
      .filter(([fieldName, field]) => field.isRequired && isFieldEmpty(field, values[fieldName]))
      .map(([fieldName]) => [fieldName, "Заполните это поле"]),
  );

/**
 * Собирает payload для бэкенда из значений формы:
 * - булевы поля приводятся к true/false
 * - пустые необязательные поля исключаются
 *   (пустая строка не пройдёт, например, валидацию email на бэкенде)
 *
 * @param {Record<string, Object>} fields - Поля из конфига хендбука
 * @param {Object} values - Текущие значения формы
 * @returns {Object} Данные для отправки на сервер
 */
export const buildPayload = (fields, values) =>
  Object.fromEntries(
    Object.entries(fields)
      .filter(
        ([fieldName, field]) =>
          field.type === "boolean" || field.isRequired || !isEmptyValue(values[fieldName]),
      )
      .map(([fieldName, field]) => [
        fieldName,
        field.type === "boolean" ? Boolean(values[fieldName]) : values[fieldName],
      ]),
  );

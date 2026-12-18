// isId - Является ли поле id-шником для записи
// isRequired - Является ли поле обязательным при создании/обновлении
// type - Тип поля, который будет рисоваться в форме (text, select, boolean)
// isEditable - false запрещает изменение поля только при обновлении (update).
//   При создании (create) поле доступно независимо от этого флага; по умолчанию true.
// isVisible - Отображать ли поле в таблице и формах (по умолчанию true)
// options - Статические варианты для type="select"
// optionsSource - Источник динамических вариантов для type="select":
//   handbook - Имя хендбука, из которого загружаются записи
//   valueField - Поле записи, которое становится значением (по умолчанию id хендбука)
//   labelFields - Поля записи, из которых собирается подпись (по умолчанию valueField)

// filtersParams - Query-параметры фильтрации GET-запроса всех сущностей (помимо page и limit)
//   name - Имя query-параметра, как его ждёт API
//   label - Подпись фильтра в UI

// Конфиг хендбука Кабинеты
const cabinetsConfig = {
  baseUrl: "/cabinets",
  tableLabel: "Кабинеты",
  filtersParams: [{ name: "buildingNumber", label: "Номер корпуса" }],
  fields: {
    id: { label: "id", isId: true, isRequired: true, isVisible: false },
    buildingNumber: {
      label: "Номер корпуса",
      isId: false,
      isRequired: true,
      type: "select",
      optionsSource: {
        handbook: "buildings",
        valueField: "number",
        labelFields: ["number"],
      },
    },
    number: { label: "Номер кабинета", isId: false, isRequired: true, isEditable: false },
    capacity: { label: "Вместимость", isId: false, isRequired: true },
    state: { label: "Состояние кабинета", isId: false, isRequired: false },
  },
};

// Конфиг хендбука Преподавательские категории
const teacherCategoriesConfig = {
  baseUrl: "/teachers-categories",
  tableLabel: "Категории преподавателей",
  fields: {
    name: { label: "Название", isId: true, isRequired: true, isVisible: true },
  },
};

// Конфиг хендбука Преподаватели
const teachersConfig = {
  baseUrl: "/teachers",
  tableLabel: "Преподаватели",
  fields: {
    id: { label: "id", isId: true, isRequired: true, isVisible: false },
    name: { label: "Имя", isId: false, isRequired: true },
    surname: { label: "Фамилия", isId: false, isRequired: true },
    lastname: { label: "Отчество", isId: false, isRequired: false },
    phoneNumber: { label: "Номер телефона", isId: false, isRequired: false },
    email: { label: "Email", isId: false, isRequired: false },
    teacherCategory: {
      label: "Категория преподавателя",
      isId: false,
      isRequired: false,
      type: "select",
      optionsSource: {
        handbook: "teacherCategories",
        valueField: "name",
        labelFields: ["name"],
      },
    },
  },
};

// Конфиг хендбука Формы оплаты
const paymentFormsConfig = {
  baseUrl: "/payment-forms",
  tableLabel: "Формы оплаты",
  fields: {
    name: { label: "Название формы оплаты", isId: true, isRequired: true, isVisible: true },
    isStateFunded: { label: "Бюджетная форма оплаты", isId: false, isRequired: true, type: "boolean" },
  },
};

// Конфиг хендбука Специальности
const specialtiesConfig = {
  baseUrl: "/specialties",
  tableLabel: "Специальности",
  fields: {
    code: { label: "Код специальности", isId: true, isRequired: true, isVisible: true },
    title: { label: "Название специальности", isId: false, isRequired: true },
  },
};

// Конфиг хендбука Корпуса
const buildingsConfig = {
  baseUrl: "/buildings",
  tableLabel: "Корпуса",
  fields: {
    number: { label: "Номер корпуса", isId: true, isRequired: true, isVisible: true, isEditable: false },
    city: { label: "Город", isId: false, isRequired: false },
    address: { label: "Адрес", isId: false, isRequired: false, isEditable: false },
    isActive: { label: "Активен ли корпус", isId: false, isRequired: false, type: "boolean" },
  },
};

// Конфиг хендбука Аттестации
const certificationsConfig = {
  baseUrl: "/certifications",
  tableLabel: "Формы аттестации",
  fields: {
    subjectId: { label: "ID дисциплины", isId: true, isRequired: true, isVisible: true },
    credit: { label: "Зачёт", isId: false, isRequired: true, type: "boolean" },
    differentiatedCredit: { label: "Дифференцированный зачёт", isId: false, isRequired: true, type: "boolean" },
    courseProject: { label: "Курсовой проект", isId: false, isRequired: true, type: "boolean" },
    courseWork: { label: "Курсовая работа", isId: false, isRequired: true, type: "boolean" },
    controlWork: { label: "Контрольная работа", isId: false, isRequired: true, type: "boolean" },
    otherForm: { label: "Другие формы аттестации", isId: false, isRequired: true, type: "boolean" },
  },
};

// Конфиг хендбука Типы занятий
const classSessionTypesConfig = {
  baseUrl: "/class-sessions-types",
  tableLabel: "Типы занятий",
  fields: {
    name: { label: "Название", isId: true, isRequired: true, isVisible: true },
    isStream: { label: "Потоковое занятие", isId: false, isRequired: true, type: "boolean" },
  },
};

// Конфиг хендбука Группы
const groupsConfig = {
  baseUrl: "/groups",
  tableLabel: "Группы",
  filtersParams: [{ name: "specialtyCode", label: "Код специальности" }],
  fields: {
    name: { label: "Название группы", isId: true, isRequired: true, isVisible: true },
    yearAdmission: { label: "Год поступления", isId: false, isRequired: true },
    countStudents: { label: "Количество студентов", isId: false, isRequired: true },
    groupAdvisorId: {
      label: "ID куратора",
      isId: false,
      isRequired: false,
      type: "select",
      optionsSource: {
        handbook: "teachers",
        valueField: "id",
        labelFields: ["surname", "name", "lastname"],
      },
    },
    specialtyCode: {
      label: "Код специальности",
      isId: false,
      isRequired: true,
      type: "select",
      optionsSource: {
        handbook: "specialties",
        valueField: "code",
        labelFields: ["title"],
      },
    },
    paymentForm: {
      label: "Форма оплаты",
      isId: false,
      isRequired: true,
      type: "select",
      optionsSource: {
        handbook: "paymentForms",
        valueField: "name",
        labelFields: ["name"],
      },
    },
  },
};

// Конфиг хендбука Учебные планы
const plansConfig = {
  baseUrl: "/plans",
  tableLabel: "Учебные планы",
  filtersParams: [{ name: "specialtyCode", label: "Код специальности" }],
  fields: {
    id: { label: "id", isId: true, isRequired: true, isVisible: false },
    year: { label: "Год учебного плана", isId: false, isRequired: true },
    specialtyCode: {
      label: "Код специальности",
      isId: false,
      isRequired: true,
      type: "select",
      optionsSource: {
        handbook: "specialties",
        valueField: "code",
        labelFields: ["title"],
      },
    },
  },
};

// Конфиг хендбука Семестры
const semestersConfig = {
  baseUrl: "/semesters",
  tableLabel: "Семестры",
  filtersParams: [{ name: "planId", label: "ID учебного плана" }],
  fields: {
    id: { label: "id", isId: true, isRequired: true, isVisible: false },
    semesterNumber: { label: "Номер семестра", isId: false, isRequired: true },
    weeks: { label: "Количество учебных недель в семестре", isId: false, isRequired: true },
    practiceWeeks: { label: "Количество недель практики в семестре", isId: false, isRequired: true },
    planId: {
      label: "ID учебного плана",
      isId: false,
      isRequired: true,
      type: "select",
      optionsSource: {
        handbook: "plans",
        valueField: "id",
        labelFields: ["year", "specialtyCode"],
      },
    },
  },
};

// Все хендбуки
export const tableConfigs = {
  cabinets: cabinetsConfig,
  teacherCategories: teacherCategoriesConfig,
  teachers: teachersConfig,
  paymentForms: paymentFormsConfig,
  specialties: specialtiesConfig,
  buildings: buildingsConfig,
  certifications: certificationsConfig,
  classSessionTypes: classSessionTypesConfig,
  groups: groupsConfig,
  plans: plansConfig,
  semesters: semestersConfig,
};

/**
 * @typedef {Object} HandbookField
 * @property {string} label - Подпись поля в таблице и форме
 * @property {boolean} [isId] - Является ли поле идентификатором записи
 * @property {boolean} [isRequired] - Обязательно ли поле при создании/обновлении
 * @property {boolean} [isEditable] - Можно ли менять поле при обновлении (по умолчанию можно)
 * @property {boolean} [isVisible=true] - Отображать ли поле в таблице и формах
 * @property {"text" | "select" | "boolean"} [type] - Тип контрола в форме (по умолчанию text)
 * @property {(string | { value: any, label: string })[]} [options] - Статические варианты для type="select"
 * @property {Object} [optionsSource] - Источник динамических вариантов для type="select"
 * @property {string} optionsSource.handbook - Имя хендбука с вариантами
 * @property {string} [optionsSource.valueField] - Поле значения (по умолчанию id хендбука)
 * @property {string[]} [optionsSource.labelFields] - Поля подписи (по умолчанию valueField)
 */

/**
 * @typedef {Object} HandbookConfig
 * @property {string} tableLabel
 * @property {string} baseUrl
 * @property {Record<string, HandbookField>} fields
 * @property {{ name: string, label: string }[]} [filtersParams] - Query-параметры фильтрации
 */

/** @returns {string[]} Список системных имён хендбуков */
export const getHandbookNames = () => Object.keys(tableConfigs);

/** @param {string} handbookName */
export const getHandbookLabel = (handbookName) => getTableConfig(handbookName).tableLabel;

/**
 * Возвращает конфиг хендбука по названию
 * @param {string} handbookName
 * @returns {HandbookConfig}
 */
export function getTableConfig(handbookName) {
  const config = tableConfigs[handbookName];
  if (!config) {
    throw new Error(
      `Неизвестный хендбук "${handbookName}". Доступные хендбуки: ${Object.keys(tableConfigs).join(", ")}`,
    );
  }
  return config;
}

/**
 * Возвращает все поля выбранного хендбука
 *  @param {string} handbookName
 */
export const getTableFields = (handbookName) => getTableConfig(handbookName).fields;

/**
 * Возвращает query-параметры фильтрации хендбука (пустой массив, если их нет)
 * @param {string} handbookName
 */
export const getFiltersParams = (handbookName) => getTableConfig(handbookName).filtersParams ?? [];

/**
 * Возвращает имя ID-поля хендбука (или null)
 * @param {string} handbookName
 */
export const getIdFieldName = (handbookName) => {
  const entry = Object.entries(getTableFields(handbookName)).find(([, field]) => field.isId);
  return entry?.[0] ?? null;
};

/**
 * Формирует колонки для TanStack Table
 * @param {string} handbookName
 */
export const getColumnDefs = (handbookName) =>
  Object.entries(getTableFields(handbookName))
    .filter(([, field]) => field.isVisible !== false)
    .map(([fieldName, field]) => ({
      accessorKey: fieldName,
      header: field.label,
    }));

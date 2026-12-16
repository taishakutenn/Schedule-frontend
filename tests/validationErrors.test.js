import assert from "node:assert/strict";
import test from "node:test";
import { getValidationErrors } from "../src/api/validationErrors.js";

test("привязывает ошибки тела запроса к полям, объединяя сообщения одного поля", () => {
  assert.deepEqual(getValidationErrors({ detail: [
    { loc: ["body", "capacity"], msg: "Ожидается число" },
    { loc: ["body", "buildingNumber"], msg: "Обязательное поле" },
    { loc: ["body", "capacity"], msg: "Должно быть больше нуля" },
  ] }), {
    fieldErrors: { capacity: "Ожидается число; Должно быть больше нуля", buildingNumber: "Обязательное поле" },
    commonErrors: [],
  });
});

test("не относит ошибки query и всего тела запроса к полям формы", () => {
  assert.deepEqual(getValidationErrors({ detail: [
    { loc: ["query", "limit"], msg: "Неверный limit" },
    { loc: ["body"], msg: "Неверные данные" },
  ] }), { fieldErrors: {}, commonErrors: ["Неверный limit", "Неверные данные"] });
});

test("обрабатывает ответы без структурированной валидации", () => {
  for (const data of [null, {}, { detail: "Конфликт" }, { detail: [null, {}] }]) {
    assert.deepEqual(getValidationErrors(data), { fieldErrors: {}, commonErrors: [] });
  }
});

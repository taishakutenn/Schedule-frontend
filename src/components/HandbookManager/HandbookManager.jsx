import { useState, useMemo } from "react";
import { useHandbookData } from "../../hooks/useHandbookData";
import { HandbookTable } from "../HandbookTable/HandbookTable";
import { ConfirmModal } from "../Modal/ConfirmModal";
import { HandbookFormModal } from "../Modal/HandbookFormModal";
import { Input } from "../Input/Input";
import Button from "../Button/Button";
import handbooksApi from "../../api/handbooks";

import { getIdFieldName } from "../../configs/handbooksConfig";

import "./handbookManager.css";

/**
 * Контейнер для управления таблицей хендбука
 *
 * @param {Object} props
 * @param {String} props.handbookName - Название текущего выбранного хендбука
 */
export function HandbookManager({ handbookName }) {
  const nextPageStr = ">";
  const previousPageStr = "<";

  // Инпут
  const [searchQuery, setSearchQuery] = useState("");
  // Пагинация
  const [pagination, setPagination] = useState({ pageIndex: 1, pageSize: 20 });
  // Выделенная строка таблицы в формате TanStack
  const [rowSelection, setRowSelection] = useState({});

  // Модальные окна
  const [isModalDeleteOpen, setIsModalDeleteOpen] = useState(false);
  // Режим формы записи: create/update, null - форма закрыта
  const [formModalMode, setFormModalMode] = useState(null);

  // Данные с сервера
  const response = useHandbookData({ handbookName, pagination });

  // Получение данных из выделенной строки
  // id выделенной строки, null если ничего не выделено
  const selectedRowId = Object.keys(rowSelection).find((key) => rowSelection[key]) ?? null;

  const idFieldName = getIdFieldName(handbookName);

  // Полная запись из данных, которые рисует таблица
  const selectedRow = useMemo(
    () => response.data?.find((row) => String(row[idFieldName]) === selectedRowId) ?? null,
    [response.data, selectedRowId, idFieldName],
  );

  // Управление данными
  const handleCreate = async (values) => {
    await handbooksApi.create(handbookName, values);
    response.refetch();
  };

  const handleUpdate = (values) => {
    console.log("Запись обновлена", values);
  };

  const handleDelete = async () => {
    if (!selectedRow) throw new Error("Выберите запись для удаления");

    await handbooksApi.delete(handbookName, selectedRow[idFieldName]);
    setRowSelection({});
    // После удаления последней записи страницы возвращаемся на предыдущую.
    if (response.data.length === 1 && pagination.pageIndex > 1) {
      setPagination((prev) => ({ ...prev, pageIndex: prev.pageIndex - 1 }));
    }
    response.refetch();
  };

  // Управление пагинацией
  const handlePreviousPage = () => {
    setPagination((prev) => ({ ...prev, pageIndex: Math.max(1, prev.pageIndex - 1) }));
  };

  const handleNextPage = () => {
    setPagination((prev) => ({ ...prev, pageIndex: prev.pageIndex + 1 }));
  };

  return (
    <div className="handbook-manager">
      <div className="handbook-manager__toolbar">
        <Button btnRefName="exceptedButton" onClick={() => setFormModalMode("create")}>
          Создать
        </Button>
        <Button btnRefName="exceptedButton" disabled={!selectedRow} onClick={() => setFormModalMode("update")}>
          Изменить
        </Button>
        <Button
          btnRefName="exceptedButton"
          variant="danger"
          disabled={!selectedRow}
          onClick={() => {
            setIsModalDeleteOpen(true);
          }}
        >
          Удалить
        </Button>
        <Input placeholder="Поиск..." value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} />
      </div>
      {response.error && <p role="alert">Не удалось загрузить таблицу: {response.error.message}</p>}
      <HandbookTable
        handbookName={handbookName}
        response={response}
        rowSelection={rowSelection}
        onRowSelectionChange={setRowSelection}
      />
      <div className="handbook-manager__pagination">
        <Button onClick={handlePreviousPage}>{previousPageStr}</Button>
        <Button disabled={true}>{pagination.pageIndex}</Button>
        <Button onClick={handleNextPage}>{nextPageStr}</Button>
      </div>

      {/* Окно формы создания/редактирования записи */}
      <HandbookFormModal
        key={formModalMode + (selectedRowId ?? "")}
        isOpen={formModalMode !== null}
        onClose={() => setFormModalMode(null)}
        onSubmit={formModalMode === "update" ? handleUpdate : handleCreate}
        handbookName={handbookName}
        mode={formModalMode ?? "create"}
        data={formModalMode === "update" ? selectedRow : null}
        title={formModalMode === "update" ? "Изменение записи" : "Создание записи"}
      />

      {/* Окно, вызываемое при удалении */}
      <ConfirmModal
        isOpen={isModalDeleteOpen}
        onClose={() => setIsModalDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Подтвердите удаление"
      >
        Вы уверены, что хотите удалить выбранную запись?
      </ConfirmModal>
    </div>
  );
}

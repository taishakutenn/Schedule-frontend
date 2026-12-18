import { useCallback, useEffect, useMemo, useState } from "react";
import { getTableConfig } from "../configs/handbooksConfig.js";

import handbooksApi from "../api/handbooks.js";

const DEFAULT_PAGE_INDEX = 1; // Начальная страница для каждого хендбука
const DEFAULT_PAGE_SIZE = 20; // Размер записей на одной странице хенбуков
const DEFAULT_PAGINATION = { pageIndex: DEFAULT_PAGE_INDEX, pageSize: DEFAULT_PAGE_SIZE };

/**
 * Хук для получения записей хендбука с сервера
 *
 * @param {Object} props
 * @param {string} props.handbookName - Название хендбука
 * @param {Object} [props.pagination=DEFAULT_PAGINATION] - Настройки пагинации
 * @param {number} [props.pagination.pageIndex] - Номер текущей страницы
 * @param {number} [props.pagination.pageSize] - Количество записей на странице
 * @param {string} [props.generalSearchValue=""] - Подстрока для поиска на сервере
 * @returns {{ data: any[] | null, isLoading: boolean, error: Error | null, refetch: () => void }}
 */
export function useHandbookData({ handbookName, pagination = DEFAULT_PAGINATION, generalSearchValue = "" }) {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const { pageIndex, pageSize } = pagination;

  // Повторная загрузка после успешного изменения данных на сервере.
  const refetch = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }, []);

  // Запрос только к текущему выбранному хендбуку
  const config = useMemo(() => {
    if (!handbookName) {
      return;
    }

    return getTableConfig(handbookName);
  }, [handbookName]);

  useEffect(() => {
    if (!config) {
      return;
    }

    let active = true;

    async function fetchHandbookData() {
      setIsLoading(true);
      setError(null);
      try {
        const response = await handbooksApi.getAll(handbookName, {
          page: pageIndex,
          limit: pageSize,
          general_search_value: generalSearchValue,
        });
        if (!active) return;
        setData(response);
        setError(null);
        setIsLoading(false);
      } catch (err) {
        if (!active) return;
        setIsLoading(false);
        setError(err);
      }
    }

    fetchHandbookData();
    return () => {
      active = false;
    };
  }, [config, handbookName, pageIndex, pageSize, reloadKey, generalSearchValue]);

  return { data, isLoading, error, refetch };
}

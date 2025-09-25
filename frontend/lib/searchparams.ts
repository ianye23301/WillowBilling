import { createParser, parseAsIsoDateTime, parseAsArrayOf } from 'nuqs'
import { createSearchParamsCache, createSerializer, parseAsInteger, parseAsString } from "nuqs/server"
import { oneYearAgo } from "@/lib/dateUtils"

export const searchParams = {
  dateTo: parseAsIsoDateTime.withOptions({shallow: false}).withDefault(new Date()),
  dateFrom: parseAsIsoDateTime.withOptions({shallow: false}).withDefault(oneYearAgo(new Date())),
  payers: parseAsString.withOptions({shallow: false}).withDefault(""),
  viewBy: parseAsString.withOptions({shallow: false}).withDefault("monthly"),

  }


export const searchParamsCache = createSearchParamsCache(searchParams);

// Parses a search param string into an array of strings
export const parseSearchParamString = (filterValue: string) => {
  if (!filterValue) return [];
  const values = filterValue.split('.');
  return values.filter((value) => value !== '');
};
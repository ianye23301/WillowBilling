import { SupabaseClient } from '@supabase/supabase-js';

async function paginateQuery<T>(
  query: any,
  pageSize: number = 500
): Promise<T[]> {
  let allData: T[] = [];
  let page = 0;
  let hasMore = true;

  while (hasMore) {
    const paginatedQuery = query.range(page * pageSize, (page + 1) * pageSize - 1);
    const { data, error } = await paginatedQuery;

    if (error) {
      throw new Error(`Error fetching data: ${error.message}`);
    }

    if (data) {
      allData = allData.concat(data as T[]);
      hasMore = data.length === pageSize;
      page++;
    } else {
      hasMore = false;
    }
  }

  return allData;
}
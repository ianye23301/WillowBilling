export function camelToSnakeCase(obj: Record<string, any>): Record<string, any> {
    return Object.keys(obj).reduce<Record<string, any>>((acc, key) => {
      const newKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
      acc[newKey] = obj[key];
      return acc;
    }, {});
  }


  export function snakeToCamelCase(obj: Record<string, any>): Record<string, any> {
    return Object.keys(obj).reduce<Record<string, any>>((acc, key) => {
      const newKey = key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
      acc[newKey] = obj[key];
      return acc;
    }, {});
  }
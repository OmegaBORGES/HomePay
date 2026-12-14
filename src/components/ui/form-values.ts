export const optionalNumber = {
  setValueAs: (value: string | number | null) => (value === "" || value === null ? null : Number(value)),
};

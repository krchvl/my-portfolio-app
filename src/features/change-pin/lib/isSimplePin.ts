export const isSimplePin = (pin: string) => {
  if (/^(\d)\1+$/.test(pin)) return true;

  const sequential = '012345678909876543210';
  if (sequential.includes(pin)) return true;

  return false;
};

import { customAlphabet } from "nanoid";

const nanoId10 = customAlphabet("0123456789", 10);

export const generateIsbn = () => {
  return "978" + nanoId10(); 
};

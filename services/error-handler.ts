// Global reference for non-component usage to avoid circular dependencies
let showErrorRef: ((title: string, message: string, code?: string) => void) | null = null;

export const registerShowError = (fn: (title: string, message: string, code?: string) => void) => {
  showErrorRef = fn;
};

export const globalShowError = (title: string, message: string, code?: string) => {
  if (showErrorRef) {
    showErrorRef(title, message, code);
  } else {
    console.error(`[Global Error (Unregistered)] ${title}: ${message} ${code ? `(${code})` : ''}`);
  }
};

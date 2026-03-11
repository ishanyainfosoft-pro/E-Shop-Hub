export const getSessionId = (): string => {
  let id = sessionStorage.getItem('tcpl_session_id');
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem('tcpl_session_id', id);
  }
  return id;
};

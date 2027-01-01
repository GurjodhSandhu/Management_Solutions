// Largest page the backend allows (max_page_size in api/pagination.py).
// The trip page's driver and truck pickers ask for this many in one request.
export const PICKER_PAGE_SIZE = 100

// Must match PAGE_SIZE in the backend's REST_FRAMEWORK settings.
export const PAGE_SIZE = 10
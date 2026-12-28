from rest_framework.pagination import PageNumberPagination


class PageSizePagination(PageNumberPagination):
    """Same as the default (PAGE_SIZE rows per page), but a client may ask for more
    with ?page_size=N, up to a cap. The trip page's driver and truck pickers use this
    to load every driver or truck in one request."""

    page_size_query_param = "page_size"
    max_page_size = 100
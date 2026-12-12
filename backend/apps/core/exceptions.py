import logging

from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import status
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.views import exception_handler

logger = logging.getLogger(__name__)


def _flatten_errors(detail):
    """Flatten DRF nested error dicts/lists into field -> message mapping."""
    fields = {}
    if isinstance(detail, dict):
        for key, value in detail.items():
            if isinstance(value, list):
                fields[key] = ' '.join(str(v) for v in value)
            elif isinstance(value, dict):
                nested = _flatten_errors(value)
                for n_key, n_val in nested.items():
                    fields[f'{key}.{n_key}'] = n_val
            else:
                fields[key] = str(value)
    elif isinstance(detail, list):
        fields['non_field_errors'] = ' '.join(str(v) for v in detail)
    else:
        fields['non_field_errors'] = str(detail)
    return fields


def custom_exception_handler(exc, context):
    """Return consistent JSON error envelopes mapped to frontend form fields."""
    response = exception_handler(exc, context)
    if response is None and isinstance(exc, DjangoValidationError):
        raw_detail = exc.message_dict if hasattr(exc, 'message_dict') else exc.messages
        fields = _flatten_errors(raw_detail)
        first_msg = next(iter(fields.values()), 'Validation failed.')
        return Response(
            {
                'error': 'validation_error',
                'detail': first_msg,
                'fields': fields,
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    if response is None:
        view = context.get('view')
        request = context.get('request')
        logger.error(
            'Unhandled exception in %s (%s %s)',
            view.__class__.__name__ if view else 'unknown_view',
            getattr(request, 'method', '?'),
            getattr(request, 'path', '?'),
            exc_info=(type(exc), exc, exc.__traceback__),
        )
        return Response(
            {
                'error': 'server_error',
                'detail': 'An unexpected internal error occurred.',
                'fields': {},
            },
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    fields = {}
    detail_msg = 'Request failed.'

    if isinstance(exc, ValidationError):
        fields = _flatten_errors(response.data)
        first_msg = next(iter(fields.values()), 'Validation failed.')
        detail_msg = first_msg
        error_code = 'validation_error'
    else:
        error_code = getattr(exc, 'default_code', 'api_error')
        if isinstance(response.data, dict):
            detail_msg = str(response.data.get('detail', detail_msg))
            fields = {
                k: (' '.join(str(x) for x in v) if isinstance(v, list) else str(v))
                for k, v in response.data.items()
                if k != 'detail'
            }
        elif isinstance(response.data, list):
            detail_msg = ' '.join(str(x) for x in response.data)

    response.data = {
        'error': error_code,
        'detail': detail_msg,
        'fields': fields,
    }
    return response

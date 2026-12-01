from rest_framework.views import exception_handler


def custom_exception_handler(exc, context):
    """Normalize DRF error responses to include a consistent message and details payload."""
    response = exception_handler(exc, context)
    if response is None:
        return None

    data = response.data
    message = "Request failed."

    if isinstance(data, dict):
        if "detail" in data:
            message = str(data["detail"])
        else:
            first_key = next(iter(data), None)
            if first_key is not None:
                val = data[first_key]
                first_msg = val[0] if isinstance(val, list) and val else val
                message = f"{first_key}: {first_msg}"
    elif isinstance(data, list) and data:
        message = str(data[0])

    response.data = {
        "error": True,
        "message": message,
        "details": data,
    }
    return response

from io import BytesIO
from pathlib import Path
from django.conf import settings
from PIL import Image
from rest_framework.exceptions import ValidationError

ALLOWED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024  # 5 MB


def validate_uploaded_image(uploaded_file):
    """Validate uploaded image extension, size, and binary integrity."""
    ext = Path(uploaded_file.name).suffix.lower()
    if ext not in ALLOWED_IMAGE_EXTENSIONS:
        raise ValidationError(
            f"Unsupported image format '{ext}'. Allowed: JPG, JPEG, PNG, WEBP."
        )

    if uploaded_file.size > MAX_IMAGE_SIZE_BYTES:
        raise ValidationError("Image file size cannot exceed 5 MB.")

    try:
        raw_bytes = uploaded_file.read()
        img = Image.open(BytesIO(raw_bytes))
        img.verify()
        uploaded_file.seek(0)
    except Exception as exc:
        raise ValidationError("Invalid or corrupted image file.") from exc


def upload_to_cloudinary_if_enabled(uploaded_file, folder="estatepro/properties"):
    """Upload validated file to Cloudinary when configured, otherwise return None."""
    if not getattr(settings, "USE_CLOUDINARY", False):
        return None

    import cloudinary.uploader

    uploaded_file.seek(0)
    result = cloudinary.uploader.upload(
        uploaded_file,
        folder=folder,
        resource_type="image",
    )
    return result.get("secure_url")

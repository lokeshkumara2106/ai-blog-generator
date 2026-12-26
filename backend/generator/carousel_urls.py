
from django.urls import path

from .carousel_views import GenerateCarouselView

urlpatterns = [
    path(
        "generate/",
        GenerateCarouselView.as_view(),
        name="generate-carousel"
    ),
]

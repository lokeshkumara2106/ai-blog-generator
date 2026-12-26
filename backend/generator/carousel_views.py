
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

from .services.carousel_service import generate_carousel


class GenerateCarouselView(APIView):

    def post(self, request):

        topic = request.data.get("topic", "").strip()
        blog = request.data.get("blog", "").strip()

        if not topic:
            return Response(
                {"success": False, "error": "Topic is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not blog:
            return Response(
                {"success": False, "error": "Blog content is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            slides = generate_carousel(topic, blog)

            return Response({
                "success": True,
                "topic": topic,
                "slides": slides
            })

        except Exception as exc:
            print("Carousel generation error:", str(exc))

            return Response(
                {
                    "success": False,
                    "error": "Carousel generation failed. Please try again."
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

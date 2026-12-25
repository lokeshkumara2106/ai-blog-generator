from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

from .serializers import BlogRequestSerializer
from .services.crew_service import generate_blog


class GenerateBlogView(APIView):

    def post(self, request):

        serializer = BlogRequestSerializer(data=request.data)

        if not serializer.is_valid():
            return Response(
                serializer.errors,
                status=status.HTTP_400_BAD_REQUEST
            )

        topic = serializer.validated_data["topic"]

        try:
            blog = generate_blog(topic)

            return Response({
                "success": True,
                "topic": topic,
                "blog": blog
            })

        except Exception:
            return Response(
                {
                    "success": False,
                    "error": "Blog generation failed. Please try again."
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
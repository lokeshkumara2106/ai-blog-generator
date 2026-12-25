from rest_framework import serializers


class BlogRequestSerializer(serializers.Serializer):
    topic = serializers.CharField(
        required=True,
        max_length=300,
        trim_whitespace=True
    )
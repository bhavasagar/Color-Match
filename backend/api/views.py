from django.db.models import Max
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken

from .models import GameScore
from .serializers import (
    RegisterSerializer, LoginSerializer,
    UserSerializer, GameScoreSerializer,
)


def _token_response(user):
    refresh = RefreshToken.for_user(user)
    return {
        'user':    UserSerializer(user).data,
        'access':  str(refresh.access_token),
        'refresh': str(refresh),
    }


@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        return Response(_token_response(user), status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    serializer = LoginSerializer(data=request.data)
    if serializer.is_valid():
        return Response(_token_response(serializer.validated_data['user']))
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def me(request):
    return Response(UserSerializer(request.user).data)


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def scores(request):
    qs = GameScore.objects.filter(user=request.user)

    if request.method == 'GET':
        high = qs.aggregate(h=Max('score'))['h'] or 0
        return Response({
            'highScore': high,
            'games':     GameScoreSerializer(qs[:10], many=True).data,
        })

    serializer = GameScoreSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save(user=request.user)
        qs  = GameScore.objects.filter(user=request.user)
        high = qs.aggregate(h=Max('score'))['h'] or 0
        return Response({
            'highScore': high,
            'games':     GameScoreSerializer(qs[:10], many=True).data,
        }, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

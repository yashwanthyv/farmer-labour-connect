from django.shortcuts import render, get_object_or_404

# Create your views here.
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import Job, JobApplication
from .serializers import (
    JobSerializer,
    LoginSerializer,
    RegisterSerializer,
    JobApplicationSerializer
)

from rest_framework import status
from rest_framework.authtoken.models import Token

from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import permission_classes

@api_view(['GET'])
def job_list(request):
    jobs=Job.objects.filter(is_active=True, daily_wage__gt=500)

    serializer = JobSerializer(jobs, many=True)

    return Response(serializer.data)


@api_view(['POST'])
def register_user(request):
    serializer = RegisterSerializer(data=request.data)

    if serializer.is_valid():
        user = serializer.save()

        token, created = Token.objects.get_or_create(user=user)

        return Response({
            'message': 'Registration successful',
            'token': token.key,
            'username': user.username,
            'email': user.email
        }, status=status.HTTP_201_CREATED)

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )



@api_view(['POST'])
def login_user(request):
    serializer = LoginSerializer(data=request.data)

    if serializer.is_valid():
        user = serializer.validated_data['user']

        token, created = Token.objects.get_or_create(user=user)

        return Response({
            'message': 'Login successful',
            'token': token.key,
            'username': user.username
        })

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def my_jobs(request):
    jobs = Job.objects.filter(
        farmer=request.user,
        is_active=True
    )

    serializer = JobSerializer(jobs, many=True)

    return Response(serializer.data)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_job(request):

    # Check whether the logged-in user is a farmer
    if request.user.userprofile.role != 'farmer':
        return Response(
            {"error": "Only farmers can post jobs"},
            status=status.HTTP_403_FORBIDDEN
        )

    serializer = JobSerializer(data=request.data)

    if serializer.is_valid():
        serializer.save(farmer=request.user)

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )

@api_view(['PUT', 'PATCH'])
@permission_classes([IsAuthenticated])
def update_job(request, job_id):

    job = get_object_or_404(Job, id=job_id)

    if job.farmer != request.user:
        return Response(
            {"error": "You cannot update this job"},
            status=status.HTTP_403_FORBIDDEN
        )

    serializer = JobSerializer(
        job,
        data=request.data,
        partial=True
    )

    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_job(request, job_id):
    job=get_object_or_404(Job,id=job_id)
    
    
    if job.farmer != request.user:
            return Response(
                {"error": "You cannot delete this job"},
                status=status.HTTP_403_FORBIDDEN
            )
    job.delete()

    return Response(
        {"message": "Job deleted successfully"},
        status=status.HTTP_200_OK
    )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def apply_job(request, job_id):
    job = get_object_or_404(Job, id=job_id)


    if job.farmer == request.user:
        return Response(
            {"error": "You cannot apply for your own job"},
            status=status.HTTP_403_FORBIDDEN
    )
    application = JobApplication.objects.filter(
    job=job,
    labourer=request.user
    )
    if application.exists():
        return Response(
        {"error": "You have already applied for this job"},
        status=status.HTTP_400_BAD_REQUEST
        )
    application = JobApplication.objects.create(
    job=job,
    labourer=request.user
    )
    return Response(
    {"message": "Job application submitted successfully"},
    status=status.HTTP_201_CREATED
    )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def received_applications(request):

    if request.user.userprofile.role != 'farmer':
        return Response(
            {"error": "Only farmers can view received applications"},
            status=status.HTTP_403_FORBIDDEN
        )

    applications = JobApplication.objects.filter(
        job__farmer=request.user
    )

    serializer = JobApplicationSerializer(applications, many=True)
    return Response(serializer.data)
    
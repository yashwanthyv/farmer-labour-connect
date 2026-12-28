from django.shortcuts import render, get_object_or_404
import math

# Create your views here.
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import Job, JobApplication,UserProfile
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

from django.utils import timezone
from django.db import transaction, IntegrityError

def is_farmer(user):
    return UserProfile.objects.filter(
        user=user,
        role='farmer'
    ).exists()


@api_view(['GET'])
def job_list(request):
    today = timezone.localdate()

    jobs = Job.objects.filter(
        is_active=True,
        job_date__gte=today
    )

    location = request.query_params.get('location')
    min_wage = request.query_params.get('min_wage')
    title = request.query_params.get('title')

    if location:
        jobs = jobs.filter(location__icontains=location)

    if min_wage:
        try:
            min_wage = float(min_wage)

            if not math.isfinite(min_wage) or min_wage < 0:
                raise ValueError

        except ValueError:
            return Response(
                {"error": "Minimum wage must be a valid non-negative number"},
                status=status.HTTP_400_BAD_REQUEST
            )

        jobs = jobs.filter(daily_wage__gte=min_wage)

    if title:
        jobs = jobs.filter(title__icontains=title)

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
    if not is_farmer(request.user):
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

    with transaction.atomic():

        job = get_object_or_404(
            Job.objects.select_for_update(),
            id=job_id
        )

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

            workers_required = serializer.validated_data.get(
                'workers_required',
                job.workers_required
            )

            accepted_count = JobApplication.objects.filter(
                job=job,
                status='ACCEPTED'
            ).count()

            if workers_required < accepted_count:
                return Response(
                    {
                        "error": "Required workers cannot be less than accepted workers",
                        "accepted_workers": accepted_count
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            serializer.save()

            return Response(
                serializer.data,
                status=status.HTTP_200_OK
            )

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

    if not job.is_active:
        return Response(
            {"error": "This job is no longer active"},
            status=status.HTTP_400_BAD_REQUEST
        )

    if job.job_date < timezone.localdate():
        return Response(
            {"error": "This job has expired"},
            status=status.HTTP_400_BAD_REQUEST
        )

    if job.farmer == request.user:
        return Response(
            {"error": "You cannot apply for your own job"},
            status=status.HTTP_403_FORBIDDEN
        )

    if JobApplication.objects.filter(
        job=job,
        labourer=request.user
    ).exists():

        return Response(
            {"error": "You have already applied for this job"},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        with transaction.atomic():

            JobApplication.objects.create(
                job=job,
                labourer=request.user
            )

    except IntegrityError:

        if JobApplication.objects.filter(
            job=job,
            labourer=request.user
        ).exists():

            return Response(
                {"error": "You have already applied for this job"},
                status=status.HTTP_400_BAD_REQUEST
            )

        raise

    return Response(
        {"message": "Job application submitted successfully"},
        status=status.HTTP_201_CREATED
    )

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def received_applications(request):

    if not is_farmer(request.user):
        return Response(
            {"error": "Only farmers can view received applications"},
            status=status.HTTP_403_FORBIDDEN
        )

    applications = JobApplication.objects.filter(
        job__farmer=request.user
    )

    serializer = JobApplicationSerializer(applications, many=True)
    return Response(serializer.data)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def update_application(request, application_id):

    if not is_farmer(request.user):
        return Response(
            {"error": "Only farmers can update applications"},
            status=status.HTTP_403_FORBIDDEN
        )

    new_status = request.data.get('status')

    if new_status not in ['ACCEPTED', 'REJECTED']:
        return Response(
            {"error": "Invalid application status"},
            status=status.HTTP_400_BAD_REQUEST
        )

    with transaction.atomic():

        application = get_object_or_404(
            JobApplication,
            id=application_id
        )

        job = get_object_or_404(
            Job.objects.select_for_update(),
            id=application.job_id
        )

        if job.farmer != request.user:
            return Response(
                {"error": "You cannot update this application"},
                status=status.HTTP_403_FORBIDDEN
            )

        application.refresh_from_db()

        if new_status == 'ACCEPTED':

            accepted_count = JobApplication.objects.filter(
                job=job,
                status='ACCEPTED'
            ).exclude(
                id=application.id
            ).count()

            if accepted_count >= job.workers_required:
                return Response(
                    {"error": "Required worker capacity reached"},
                    status=status.HTTP_400_BAD_REQUEST
                )

        application.status = new_status
        application.save()

    return Response(
        {"message": "Application status updated successfully"},
        status=status.HTTP_200_OK
    )




@api_view(['GET'])
@permission_classes([IsAuthenticated])
def my_applications(request):
    applications = JobApplication.objects.filter(
        labourer=request.user
    )

    serializer = JobApplicationSerializer(applications, many=True)
    return Response(serializer.data)



@api_view(['GET'])
@permission_classes([IsAuthenticated])
def user_profile(request):

    profile = get_object_or_404(
        UserProfile,
        user=request.user
    )

    return Response({
        "id": request.user.id,
        "username": request.user.username,
        "email": request.user.email,
        "phone": profile.phone,
        "role": profile.role,
        "location": profile.location
    }, status=status.HTTP_200_OK)
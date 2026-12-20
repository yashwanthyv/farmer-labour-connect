from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Job, UserProfile, JobApplication
from django.contrib.auth import authenticate
from django.utils import timezone

class JobSerializer(serializers.ModelSerializer):
    class Meta:
        model = Job
        fields = '__all__'
        read_only_fields = ['farmer', 'created_at']

    def validate_job_date(self, value):
        if value < timezone.localdate():
            raise serializers.ValidationError(
                "Job date cannot be in the past"
            )
        return value

    def validate_workers_required(self, value):
        if value < 1:
            raise serializers.ValidationError(
                "At least one worker is required"
            )
        return value

    def validate_daily_wage(self, value):
        if value <= 0:
            raise serializers.ValidationError(
                "Daily wage must be greater than zero"
            )
        return value

class RegisterSerializer(serializers.ModelSerializer):

    phone = serializers.CharField()
    role = serializers.ChoiceField(
        choices=['farmer', 'labourer']
    )
    location = serializers.CharField()
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = [
            'username',
            'email',
            'password',
            'phone',
            'role',
            'location'
        ]

    def create(self, validated_data):
        phone = validated_data.pop('phone')
        role = validated_data.pop('role')
        location = validated_data.pop('location')

        user = User.objects.create_user(**validated_data)

        UserProfile.objects.create(
            user=user,
            phone=phone,
            role=role,
            location=location
        )

        return user


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)

    def validate(self, data):
        user = authenticate(
            username=data['username'],
            password=data['password']
        )

        if not user:
            raise serializers.ValidationError(
                "Invalid username or password"
            )

        data['user'] = user
        return data


class JobApplicationSerializer(serializers.ModelSerializer):

    class Meta:
        model = JobApplication
        fields = '__all__'
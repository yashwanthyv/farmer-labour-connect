from django.urls import path
from . import views

urlpatterns = [
    path('jobs/', views.job_list, name='job-list'),
    path('register/', views.register_user, name='register'),
    path('login/', views.login_user, name='login'),
    path('my-jobs/', views.my_jobs, name='my-jobs'),
    path('create-job/', views.create_job, name='create-job'),
    path('update-job/<int:job_id>/', views.update_job, name='update-job'),
    path('delete-job/<int:job_id>/', views.delete_job, name='delete-job'),
    path('apply-job/<int:job_id>/', views.apply_job, name='apply-job'),
    path('received-applications/',views.received_applications,name='received-applications'),
    path('update-application/<int:application_id>/',views.update_application,name='update-application'),
    path('my-applications/',views.my_applications,name='my-applications'),
    path('me/', views.user_profile),
    
]
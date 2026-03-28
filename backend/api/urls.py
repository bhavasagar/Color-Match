from django.urls import path
from . import views

urlpatterns = [
    path('auth/register/', views.register, name='register'),
    path('auth/login/',    views.login,    name='login'),
    path('auth/me/',       views.me,       name='me'),
    path('scores/',        views.scores,   name='scores'),
]

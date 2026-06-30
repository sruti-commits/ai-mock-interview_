from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from . import views

urlpatterns = [
    # Auth endpoints
    path('token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('register/', views.register_user, name='register_user'),

    # Interview endpoints
    path('interviews/start/', views.start_interview, name='start_interview'),
    path('interviews/<str:interview_id>/answer/', views.submit_answer, name='submit_answer'),
    path('interviews/<str:interview_id>/', views.get_interview, name='get_interview'),
]

from django.urls import path
from .views import ContactCreateView, DashboardView, HealthView

urlpatterns = [
    path('health/', HealthView.as_view(), name='health'),
    path('contact/', ContactCreateView.as_view(), name='contact'),
    path('dashboard/', DashboardView.as_view(), name='dashboard'),
]

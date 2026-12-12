from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import CompetitionViewSet

router = DefaultRouter()
router.register(r'competitions', CompetitionViewSet, basename='competition')

urlpatterns = [
    path('', include(router.urls)),
]
